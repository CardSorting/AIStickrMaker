import { db } from "@db";
import { users, follows, stickers, profiles } from "@db/schema";
import { desc, eq, and, sql } from "drizzle-orm";
import { IUserRepository, UserQueryParams } from "./IUserRepository";
import { UserQueryResult, FollowerDataResult } from "../types";
import { DrizzleTransaction } from "../types";

export class DrizzleUserRepository implements IUserRepository {
  constructor(private tx: DrizzleTransaction) {}

  async findUsers(params: UserQueryParams): Promise<UserQueryResult[]> {
    const followerSubquery = this.tx
      .select({
        userId: follows.followingId,
        count: sql<number>`count(*)::int`,
        earliestFollow: sql<Date>`MIN(${follows.createdAt})`,
      })
      .from(follows)
      .groupBy(follows.followingId)
      .as('follower_counts');

    const query = this.tx
      .select({
        id: users.id,
        username: users.username,
        createdAt: users.createdAt,
        profile: {
          bio: profiles.bio,
          avatarUrl: profiles.avatarUrl,
        },
        followerCount: sql<number>`COALESCE(follower_counts.count, 0)`,
        earliestFollow: sql<Date>`follower_counts.earliest_follow`,
      })
      .from(users)
      .leftJoin(followerSubquery, eq(users.id, followerSubquery.userId))
      .leftJoin(profiles, eq(users.id, profiles.userId));

    // Apply limit if provided
    if (params.limit) {
      query.limit(params.limit + 1);
    }

    return query.execute() as Promise<UserQueryResult[]>;
  }

  async getFollowerStats(userId: string): Promise<FollowerDataResult> {
    const result = await this.tx
      .select({
        count: sql<number>`count(*)::int`,
        earliestFollow: sql<Date>`MIN(${follows.createdAt})`,
      })
      .from(follows)
      .where(eq(follows.followingId, userId))
      .execute();

    return {
      userId,
      count: result[0]?.count || 0,
      earliestFollow: result[0]?.earliestFollow || new Date(),
    };
  }

  async getUserStickers(userId: string) {
    return this.tx.query.stickers.findMany({
      where: eq(stickers.userId, userId),
      limit: 1,
      orderBy: [desc(stickers.createdAt)],
      columns: {
        id: true,
        prompt: true,
        status: true,
        createdAt: true,
      },
      with: {
        likes: {
          columns: {
            userId: true,
          }
        }
      }
    });
  }

  async getFollowingStatus(followerId: string, followingId: string): Promise<boolean> {
    const result = await this.tx.query.follows.findFirst({
      where: and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      )
    });
    return !!result;
  }
}
