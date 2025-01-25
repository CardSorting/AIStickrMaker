import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useParams } from "wouter";
import { ProfileHeader } from "@/components/social/ProfileHeader";
import { StickerCard } from "@/components/social/StickerCard";
import { useSocial } from "@/hooks/useSocial";
import { Loader2 } from "lucide-react";
import type { CuratedSticker } from "@/types/categorization";

export default function Profile() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { profile, isLoading } = useSocial(userId || "");
  
  if (!userId) return null;
  
  if (isLoading) {
    return (
      <div className="container py-8 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  
  if (!profile) return null;

  // Map SocialSticker to CuratedSticker
  const curatedStickers: CuratedSticker[] = profile.stickers.map(sticker => ({
    ...sticker,
    categories: [],
    tags: [],
    isPublished: true, // Assume published since it's visible on profile
  }));
  
  return (
    <div className="container py-8 space-y-8">
      <ProfileHeader 
        userId={userId} 
        isOwnProfile={user?.id === userId}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {curatedStickers.map((sticker) => (
          <StickerCard
            key={sticker.id}
            sticker={sticker}
          />
        ))}
      </div>
    </div>
  );
}
