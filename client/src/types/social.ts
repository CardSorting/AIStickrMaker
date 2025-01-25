export interface Profile {
  id: string;
  userId: string;
  bio: string | null;
  avatarUrl: string | null;
  displayName: string | null;
  username: string;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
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
