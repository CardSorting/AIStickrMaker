import { PgTransaction } from "drizzle-orm/pg-core";
import { NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import { ExtractTablesWithRelations, sql } from "drizzle-orm";
import * as schema from "@db/schema";

export type DrizzleTransaction = PgTransaction<
  NodePgQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

export interface TimeFactors {
  hourOfDay: number;     // 0-23
  dayOfWeek: number;     // 0-6
  weekOfMonth: number;   // 1-5
}

export interface FollowerMetrics {
  totalCount: number;
  recentGrowth: number;    // New followers in last 7 days
  retentionRate: number;   // % keeping followers
  engagementScore: number; // Based on likes/interactions
}

export interface AgeFactors {
  accountAge: number;      // in days
  activityLevel: number;   // posts per week
  consistencyScore: number;// regular activity
}

export interface TrendingMetrics {
  velocityScore: number;   // Rate of follower gain
  accelerationScore: number;// Change in growth rate
  momentumPeriod: number;  // Duration of trend
}

export interface ScoringConfig {
  weights: {
    follower: number;
    age: number;
    trending: number;
  };
  timeFactors: {
    dailyRotation: boolean;
    weekendBoost: boolean;
    monthlyTrend: boolean;
  };
  decayRates: {
    follower: number;
    trending: number;
  };
}

export interface ScoringParams {
  followerMetrics: FollowerMetrics;
  ageFactors: AgeFactors;
  timeFactors: TimeFactors;
  trendingMetrics: TrendingMetrics;
}

export interface User {
  id: string;
  username: string;
  createdAt: Date;
  profile?: {
    id: string;
    bio: string | null;
    avatarUrl: string | null;
    displayName: string | null;
  } | null;
  followerCount: number;
  voteCount: number;
  userVote: 'upvote' | 'downvote' | null;
  score?: number;
}

export interface MappedUser {
  id: string;
  userId: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  displayName: string | null;
  isFollowing: boolean;
  followerCount: number;
  voteCount: number;
  userVote: 'upvote' | 'downvote' | null;
  stickers: Array<{
    id: string;
    prompt: string;
    status: string;
    createdAt: Date;
    url?: string;
    likeCount: number;
    isLiked: boolean;
  }>;
}

export interface UserQueryResult {
  id: string;
  username: string;
  createdAt: Date;
  profile: {
    id: string;
    bio: string | null;
    avatarUrl: string | null;
    displayName: string | null;
  } | null;
  followerCount: number;
  earliestFollow?: Date;
  recentFollowers?: number;
  totalLikes?: number;
  weeklyPosts?: number;
  voteCount: number;
  userVote: 'upvote' | 'downvote' | null;
}

export interface StickerQueryResult {
  id: string;
  prompt: string;
  status: string;
  createdAt: Date;
  likes: Array<{
    userId: string;
  }>;
}

export interface FollowerDataResult {
  userId: string;
  count: number;
  earliestFollow: Date;
  recentGrowth: number;
  retentionRate: number;
}

export interface QueryResult<T> {
  data: T[];
  hasNextPage: boolean;
  nextCursor?: string;
}

export interface DiscoveryConfig {
  defaultLimit: number;
  maxLimit: number;
  minAccountAge: number; // in days
  maxAccountAge: number; // in days
}
