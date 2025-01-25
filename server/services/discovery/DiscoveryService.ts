import { db } from "@db";
import { IDiscoveryService, DiscoveryResponse } from "./interfaces/IDiscoveryService";
import { IScoringStrategy } from "./interfaces/IScoringStrategy";
import { DrizzleUserRepository } from "./repositories/DrizzleUserRepository";
import { IUserRepository } from "./repositories/IUserRepository";
import { User, MappedUser, DrizzleTransaction, ScoringParams } from "./types";

export class DiscoveryService implements IDiscoveryService {
  constructor(
    private readonly scoringStrategy: IScoringStrategy,
    private readonly defaultLimit: number = 12
  ) {}

  async getUsers(
    currentUserId: string,
    cursor?: string,
    limit: number = this.defaultLimit
  ): Promise<DiscoveryResponse> {
    return await db.transaction(async (tx: DrizzleTransaction) => {
      const repository = new DrizzleUserRepository(tx);
      const queryResults = await this.queryUsers(repository, {
        currentUserId,
        cursor,
        limit: limit + 1
      });
      
      const hasNextPage = queryResults.length > limit;
      const userResults = hasNextPage ? queryResults.slice(0, -1) : queryResults;

      const mappedUsers = await this.mapUsersWithDetails(repository, userResults, currentUserId);

      return {
        users: mappedUsers,
        nextCursor: hasNextPage ? userResults[userResults.length - 1].score.toString() : undefined
      };
    });
  }

  private async queryUsers(
    repository: IUserRepository,
    params: { currentUserId: string; cursor?: string; limit?: number }
  ): Promise<User[]> {
    const results = await repository.findUsers(params);
    const now = new Date();

    // Calculate scores using the strategy
    const scoredResults = await Promise.all(
      results.map(async (user) => {
        const accountAge = 
          (now.getTime() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24);

        const timeFactors = {
          hourOfDay: now.getHours(),
          dayOfWeek: now.getDay(),
          weekOfMonth: Math.ceil(now.getDate() / 7)
        };

        const followerMetrics = {
          totalCount: user.followerCount,
          recentGrowth: user.recentFollowers || 0,
          retentionRate: 1.0, // Will be calculated from stats
          engagementScore: user.totalLikes ? user.totalLikes / user.followerCount : 0
        };

        const ageFactors = {
          accountAge,
          activityLevel: user.weeklyPosts || 0,
          consistencyScore: this.calculateConsistencyScore(user.weeklyPosts || 0)
        };

        const trendingMetrics = {
          velocityScore: (user.recentFollowers || 0) / 7, // Daily growth rate
          accelerationScore: ((user.recentFollowers || 0) / user.followerCount) || 0,
          momentumPeriod: 7 // Default to weekly trending
        };

        // Get detailed follower stats for retention calculation
        const stats = await repository.getFollowerStats(user.id);
        followerMetrics.retentionRate = stats.retentionRate;

        const score = await this.scoringStrategy.calculateScore({
          followerMetrics,
          ageFactors,
          timeFactors,
          trendingMetrics
        });

        return { ...user, score };
      })
    );

    // Filter by cursor and sort by score
    return scoredResults
      .filter(user => !params.cursor || user.score < parseFloat(params.cursor))
      .sort((a, b) => b.score - a.score)
      .slice(0, params.limit);
  }

  private calculateConsistencyScore(weeklyPosts: number): number {
    // Normalize weekly posts to a 0-1 score
    // 0 posts = 0, 7+ posts = 1 (one per day)
    return Math.min(weeklyPosts / 7, 1);
  }

  private async mapUsersWithDetails(
    repository: IUserRepository,
    users: User[],
    currentUserId: string
  ): Promise<MappedUser[]> {
    const userStickers = await Promise.all(
      users.map(user => repository.getUserStickers(user.id))
    );

    const followingStatus = await Promise.all(
      users.map(user => repository.getFollowingStatus(currentUserId, user.id))
    );

    return users.map((user, index) => ({
      id: user.id,
      userId: user.id,
      username: user.username,
      bio: user.profile?.bio || null,
      avatarUrl: user.profile?.avatarUrl || null,
      isFollowing: followingStatus[index],
      followerCount: user.followerCount,
      stickers: userStickers[index].map(sticker => ({
        ...sticker,
        url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
        likeCount: sticker.likes.length,
        isLiked: sticker.likes.some(like => like.userId === currentUserId)
      }))
    }));
  }
}
