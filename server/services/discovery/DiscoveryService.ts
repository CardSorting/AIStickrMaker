import { db } from "@db";
import { IDiscoveryService, DiscoveryResponse } from "./interfaces/IDiscoveryService";
import { IScoringStrategy } from "./interfaces/IScoringStrategy";
import { DrizzleUserRepository } from "./repositories/DrizzleUserRepository";
import { IUserRepository } from "./repositories/IUserRepository";
import { User, MappedUser, DrizzleTransaction } from "./types";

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
    const currentHour = new Date().getHours();
    const results = await repository.findUsers(params);

    // Calculate scores using the strategy
    const scoredResults = await Promise.all(
      results.map(async (user) => {
        const accountAge = 
          (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24);
        
        const score = await this.scoringStrategy.calculateScore({
          followerCount: user.followerCount,
          accountAge,
          earliestFollow: user.earliestFollow,
          currentHour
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
