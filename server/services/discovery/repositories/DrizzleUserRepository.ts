import { db } from "@db";
import { users, follows, stickers, profiles, likes, profileVotes } from "@db/schema";
import { desc, eq, and, sql, gt } from "drizzle-orm";
import { IUserRepository, UserQueryParams } from "./IUserRepository";
import { UserQueryResult, FollowerDataResult, DrizzleTransaction, StickerQueryResult } from "../types";

export class DrizzleUserRepository implements IUserRepository {
  constructor(private tx: DrizzleTransaction) {}

  async getProfile(userId: string): Promise<{ id: string } | null> {
    const profile = await this.tx.query.profiles.findFirst({
      where: eq(profiles.userId, userId),
      columns: { id: true }
    });
    return profile || null;
  }

  async getUserVote(userId: string, profileId: string): Promise<'upvote' | 'downvote' | null> {
    const vote = await this.tx.query.profileVotes.findFirst({
      where: and(
        eq(profileVotes.voterId, userId),
        eq(profileVotes.profileId, profileId)
      ),
      columns: { voteType: true }
    });
    return (vote?.voteType as 'upvote' | 'downvote' | null) || null;
  }

  async findUsers(params: UserQueryParams): Promise<UserQueryResult[]> {
    const followerSubquery = this.tx
      .select({
        userId: follows.followingId,
        count: sql<number>`count(*)::int`.as('follower_count'),
        earliestFollow: sql<Date>`MIN(${follows.createdAt})`.as('earliest_follow'),
        recentFollowers: sql<number>`
          COUNT(CASE WHEN ${follows.createdAt} > NOW() - INTERVAL '7 days' THEN 1 END)::int
        `.as('recent_followers'),
      })
      .from(follows)
      .groupBy(follows.followingId)
      .as('follower_counts');

    const weeklyPostsSubquery = this.tx
      .select({
        userId: stickers.userId,
        count: sql<number>`count(*)::int`.as('weekly_post_count'),
      })
      .from(stickers)
      .where(gt(stickers.createdAt, sql`NOW() - INTERVAL '7 days'`))
      .groupBy(stickers.userId)
      .as('weekly_posts');

    const likesSubquery = this.tx
      .select({
        userId: stickers.userId,
        likeCount: sql<number>`count(*)::int`.as('like_count'),
      })
      .from(stickers)
      .leftJoin(likes, eq(likes.stickerId, stickers.id))
      .groupBy(stickers.userId)
      .as('sticker_likes');

    // Add vote counts subquery
    const votesSubquery = this.tx
      .select({
        profileId: profileVotes.profileId,
        voteCount: sql<number>`
          SUM(CASE 
            WHEN vote_type = 'upvote' THEN 1 
            WHEN vote_type = 'downvote' THEN -1 
            ELSE 0 
          END)::int
        `.as('vote_count'),
      })
      .from(profileVotes)
      .groupBy(profileVotes.profileId)
      .as('vote_counts');

    // Add user vote subquery
    const userVoteSubquery = this.tx
      .select({
        profileId: profileVotes.profileId,
        voteType: profileVotes.voteType,
      })
      .from(profileVotes)
      .where(eq(profileVotes.voterId, params.currentUserId))
      .as('user_votes');

    const query = this.tx
      .select({
        id: users.id,
        username: users.username,
        createdAt: users.createdAt,
        profile: {
          id: profiles.id,
          bio: profiles.bio,
          avatarUrl: profiles.avatarUrl,
          displayName: profiles.displayName,
        },
        followerCount: sql<number>`COALESCE(follower_counts.follower_count, 0)`,
        earliestFollow: sql<Date>`COALESCE(follower_counts.earliest_follow, NOW())`.as('earliest_follow'),
        recentFollowers: sql<number>`COALESCE(follower_counts.recent_followers, 0)`.as('recent_followers'),
        weeklyPosts: sql<number>`COALESCE(weekly_posts.weekly_post_count, 0)`,
        totalLikes: sql<number>`COALESCE(sticker_likes.like_count, 0)`,
        voteCount: sql<number>`COALESCE(vote_counts.vote_count, 0)`,
        userVote: sql<string>`COALESCE(user_votes.vote_type, NULL)`,
      })
      .from(users)
      .leftJoin(followerSubquery, eq(users.id, followerSubquery.userId))
      .leftJoin(profiles, eq(users.id, profiles.userId))
      .leftJoin(weeklyPostsSubquery, eq(users.id, weeklyPostsSubquery.userId))
      .leftJoin(likesSubquery, eq(users.id, likesSubquery.userId))
      .leftJoin(votesSubquery, eq(profiles.id, votesSubquery.profileId))
      .leftJoin(userVoteSubquery, eq(profiles.id, userVoteSubquery.profileId))
      .groupBy(
        users.id,
        users.username,
        users.createdAt,
        profiles.id,
        profiles.bio,
        profiles.avatarUrl,
        profiles.displayName,
        profiles.userId,
        sql<number>`follower_counts.follower_count`,
        sql<Date>`COALESCE(follower_counts.earliest_follow, NOW())`,
        sql<number>`COALESCE(follower_counts.recent_followers, 0)`,
        sql<number>`weekly_posts.weekly_post_count`,
        sql<number>`sticker_likes.like_count`,
        sql<number>`vote_counts.vote_count`,
        sql<string>`user_votes.vote_type`
      );

    // Apply limit if provided
    if (params.limit) {
      query.limit(params.limit);
    }

    return query.execute() as Promise<UserQueryResult[]>;
  }

  async getFollowerStats(userId: string): Promise<FollowerDataResult> {
    const result = await this.tx
      .select({
        count: sql<number>`count(*)::int`.as('follower_count'),
        earliestFollow: sql<Date>`MIN(${follows.createdAt})`.as('earliest_follow'),
        recentGrowth: sql<number>`
          COUNT(CASE WHEN ${follows.createdAt} > NOW() - INTERVAL '7 days' THEN 1 END)::float /
          NULLIF(COUNT(CASE WHEN ${follows.createdAt} <= NOW() - INTERVAL '7 days' THEN 1 END), 0)
        `.as('recent_growth'),
        retentionRate: sql<number>`
          COUNT(CASE WHEN ${follows.createdAt} <= NOW() - INTERVAL '30 days' THEN 1 END)::float /
          NULLIF(COUNT(*), 0)
        `.as('retention_rate'),
      })
      .from(follows)
      .where(eq(follows.followingId, userId))
      .execute();

    const stats = result[0];
    return {
      userId,
      count: stats?.count || 0,
      earliestFollow: stats?.earliestFollow || new Date(),
      recentGrowth: stats?.recentGrowth || 0,
      retentionRate: stats?.retentionRate || 1,
    };
  }

  async getUserStickers(userId: string): Promise<StickerQueryResult[]> {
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
