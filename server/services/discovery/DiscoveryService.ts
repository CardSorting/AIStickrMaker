import { db } from "@db";
import { IDiscoveryService, DiscoveryResponse } from "./interfaces/IDiscoveryService";
import { DrizzleUserRepository } from "./repositories/DrizzleUserRepository";
import { IUserRepository } from "./repositories/IUserRepository";
import { User, MappedUser, DrizzleTransaction } from "./types";

export class DiscoveryService implements IDiscoveryService {
  constructor(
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
        nextCursor: hasNextPage ? userResults[userResults.length - 1].voteCount.toString() : undefined
      };
    });
  }

  private async queryUsers(
    repository: IUserRepository,
    params: { currentUserId: string; cursor?: string; limit?: number }
  ): Promise<User[]> {
    const results = await repository.findUsers(params);

    // Sort by vote count
    return results
      .filter(user => !params.cursor || user.voteCount < parseInt(params.cursor))
      .sort((a, b) => {
        // First sort by vote count
        const voteCompare = b.voteCount - a.voteCount;
        if (voteCompare !== 0) return voteCompare;
        
        // Then by follower count
        const followerCompare = b.followerCount - a.followerCount;
        if (followerCompare !== 0) return followerCompare;
        
        // Finally by account age (newer first)
        return b.createdAt.getTime() - a.createdAt.getTime();
      })
      .slice(0, params.limit)
      .map(user => ({
        ...user,
        score: user.voteCount // Use vote count as score for cursor
      }));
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

    const userVotes = await Promise.all(
      users.map(async user => {
        const profile = await repository.getProfile(user.id);
        if (!profile) return null;
        return repository.getUserVote(currentUserId, profile.id);
      })
    );

    return users.map((user, index) => ({
      id: user.profile?.id || user.id, // Use profile ID as primary ID
      userId: user.id, // Keep user ID separate
      username: user.username,
      bio: user.profile?.bio || null,
      avatarUrl: user.profile?.avatarUrl || null,
      displayName: user.profile?.displayName || null,
      isFollowing: followingStatus[index],
      followerCount: user.followerCount,
      voteCount: user.voteCount || 0,
      userVote: userVotes[index] || null,
      stickers: userStickers[index].map(sticker => ({
        ...sticker,
        url: sticker.status === 'completed' ? `/api/stickers/${sticker.id}/image` : undefined,
        likeCount: sticker.likes.length,
        isLiked: sticker.likes.some(like => like.userId === currentUserId)
      }))
    }));
  }
}
