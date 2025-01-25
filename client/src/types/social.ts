export interface Comment {
  id: string;
  profileId: string;
  authorId?: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  voteCount: number;
  userVote?: 'upvote' | 'downvote' | null;
  author?: {
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
  replies?: Comment[];
}

export interface Profile {
  id: string;
  userId: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  displayName: string | null;
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
  voteCount: number;
  userVote: 'upvote' | 'downvote' | null;
  stickers: SocialSticker[];
}

export type VoteType = 'upvote' | 'downvote';

export interface VoteResponse {
  success: boolean;
  voteCount: number;
  userVote: VoteType | null;
}

export interface CommentResponse {
  success: boolean;
  comment: Comment;
}

export interface CommentsResponse {
  comments: Comment[];
}

export interface SocialSticker {
  id: string;
  prompt: string;
  createdAt: string;
  status: string;
  url?: string;
  likeCount: number;
  isLiked: boolean;
}
