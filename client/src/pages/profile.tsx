import { useUser } from "@clerk/clerk-react";
import { useParams } from "wouter";
import { ProfileHeader } from "@/components/social/ProfileHeader";
import { StickerGrid } from "@/components/social/StickerGrid";
import { useSocial } from "@/hooks/useSocial";
import { Loader2 } from "lucide-react";

export default function Profile() {
  const { userId } = useParams();
  const { user, isLoaded: isAuthLoaded } = useUser();
  
  // Show loading state while auth is initializing
  if (!isAuthLoaded) {
    return (
      <div className="container py-8 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  // Always call hooks at the top level
  const social = useSocial(userId);
  const profile = social.profile;
  const isLoading = social.isLoading;
  
  if (!userId) return null;
  
  if (isLoading) {
    return (
      <div className="container py-8 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  
  if (!profile || !userId) return null;
  
  return (
    <div className="container py-8 space-y-8">
      <ProfileHeader 
        userId={userId} 
        isOwnProfile={user?.id === userId}
      />
      <StickerGrid stickers={social.stickers} />
    </div>
  );
}
