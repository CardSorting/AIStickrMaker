import { Profile } from "@/types/social";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface UserCardProps {
  profile: Profile;
  onFollow: (userId: string) => void;
  onUnfollow: (userId: string) => void;
  isFollowing?: boolean;
}

export function UserCard({ profile, onFollow, onUnfollow, isFollowing }: UserCardProps) {
  const previewStickers = profile.stickers.slice(0, 4);
  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <Card className="overflow-hidden group">
      <Link href={`/profile/${profile.userId}`}>
        <CardHeader className="flex flex-row items-center gap-4 pb-4 cursor-pointer group-hover:bg-accent/50 transition-colors">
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
      </Link>
      <Link href={`/profile/${profile.userId}`}>
        <CardContent className="pb-4 cursor-pointer">
        {previewStickers.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {previewStickers.map((sticker) => (
              <div key={sticker.id} className="aspect-square rounded-md overflow-hidden">
                <img 
                  src={sticker.url} 
                  alt={sticker.prompt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            No stickers yet
          </div>
        )}
        </CardContent>
      </Link>
    </Card>
  );
}
