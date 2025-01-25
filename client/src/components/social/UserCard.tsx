import { Profile, SocialSticker } from "@/types/social";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface UserCardProps {
  profile: Profile;
  stickers?: SocialSticker[];
  onFollow: (userId: string) => void;
  onUnfollow: (userId: string) => void;
  isFollowing?: boolean;
}

export function UserCard({ profile, stickers = [], onFollow, onUnfollow, isFollowing }: UserCardProps) {
  const latestSticker = stickers[0];
  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center gap-4 pb-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={profile.avatarUrl || undefined} alt={profile.username} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">{profile.username}</h3>
            {profile.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2">{profile.bio}</p>
            )}
          </div>
        <Button
          variant={isFollowing ? "outline" : "default"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            isFollowing ? onUnfollow(profile.userId) : onFollow(profile.userId);
          }}
          className="ml-auto"
        >
          {isFollowing ? "Unfollow" : "Follow"}
        </Button>
      </CardHeader>
        <CardContent className="pb-4">
        {latestSticker ? (
          <div className="space-y-2">
            <div className="aspect-square rounded-md overflow-hidden">
              <img 
                src={latestSticker.url} 
                alt={latestSticker.prompt}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-muted-foreground">{latestSticker.prompt}</p>
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            No stickers yet
          </div>
        )}
        </CardContent>
    </Card>
  );
}
