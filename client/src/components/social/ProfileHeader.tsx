import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Edit, UserPlus, UserMinus, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSocial } from "@/hooks/useSocial";

interface ProfileHeaderProps {
  userId: string;
  isOwnProfile?: boolean;
}

export function ProfileHeader({ userId, isOwnProfile = false }: ProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  
  const {
    profile,
    isLoading,
    updateProfile,
    isUpdating,
    follow,
    unfollow,
    isFollowing,
    isUnfollowing,
  } = useSocial(userId);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) return null;

  // Initialize form values when dialog opens
  useEffect(() => {
    if (isEditing && profile) {
      setBio(profile.bio || "");
      setAvatarUrl(profile.avatarUrl || "");
      setDisplayName(profile.displayName || "");
    }
  }, [isEditing, profile]);

  const handleUpdateProfile = () => {
    updateProfile({ bio, avatarUrl, displayName });
    setIsEditing(false);
  };

  return (
    <Card>
      <CardHeader className="relative">
        {isOwnProfile && (
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-4"
              >
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label>Display Name</label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your display name"
                  />
                </div>
                <div className="grid gap-2">
                  <label>Avatar URL</label>
                  <Input
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.png"
                  />
                </div>
                <div className="grid gap-2">
                  <label>Bio</label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself"
                  />
                </div>
                <Button onClick={handleUpdateProfile} disabled={isUpdating}>
                  {isUpdating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={profile.avatarUrl || undefined} />
            <AvatarFallback>{profile.username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{profile.displayName || profile.username}</h2>
            <p className="text-muted-foreground">{profile.bio || "No bio yet"}</p>
          </div>
          {!isOwnProfile && (
            <Button
              variant={profile.isFollowing ? "outline" : "default"}
              onClick={() =>
                profile.isFollowing
                  ? unfollow(profile.userId)
                  : follow(profile.userId)
              }
              disabled={isFollowing || isUnfollowing}
            >
              {isFollowing || isUnfollowing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : profile.isFollowing ? (
                <>
                  <UserMinus className="mr-2 h-4 w-4" />
                  Unfollow
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Follow
                </>
              )}
            </Button>
          )}
        </div>
        <div className="mt-4 flex gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{profile.followerCount}</div>
            <div className="text-sm text-muted-foreground">Followers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{profile.followingCount}</div>
            <div className="text-sm text-muted-foreground">Following</div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
