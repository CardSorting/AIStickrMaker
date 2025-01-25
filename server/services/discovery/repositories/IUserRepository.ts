import { User, UserQueryResult, FollowerDataResult } from "../types";

export interface UserQueryParams {
  cursor?: string;
  limit?: number;
  currentUserId: string;
}

export interface IUserRepository {
  findUsers(params: UserQueryParams): Promise<UserQueryResult[]>;
  getFollowerStats(userId: string): Promise<FollowerDataResult>;
  getUserStickers(userId: string): Promise<{
    id: string;
    prompt: string;
    status: string;
    createdAt: Date;
    likes: Array<{ userId: string }>;
  }[]>;
  getFollowingStatus(followerId: string, followingId: string): Promise<boolean>;
  getProfile(userId: string): Promise<{ id: string } | null>;
  getUserVote(userId: string, profileId: string): Promise<'upvote' | 'downvote' | null>;
}
