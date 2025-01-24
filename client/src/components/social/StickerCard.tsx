import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Download, Loader2 } from "lucide-react";
import type { CuratedSticker } from "@/types/categorization";
import { useSocial } from "@/hooks/useSocial";

interface StickerCardProps {
  sticker: CuratedSticker;
  onDownload?: (url: string) => void;
}

export function StickerCard({ sticker, onDownload }: StickerCardProps) {
  const { likeSticker, unlikeSticker, isLiking, isUnliking } = useSocial();

  const handleLike = () => {
    if (sticker.isLiked) {
      unlikeSticker(sticker.id);
    } else {
      likeSticker(sticker.id);
    }
  };

  const handleDownload = () => {
    if (sticker.url && onDownload) {
      onDownload(sticker.url);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-4 space-y-4">
        {sticker.url ? (
          <img
            src={sticker.url}
            alt={sticker.prompt}
            className="w-full h-48 object-cover rounded-lg"
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center rounded-lg">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {sticker.prompt}
        </p>
        
        {/* Categories */}
        {sticker.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {sticker.categories.map((category) => (
              <Badge key={category.id} variant="secondary" className="text-xs">
                {category.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Tags */}
        {sticker.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {sticker.tags.map((tag) => (
              <Badge key={tag.id} variant="outline" className="text-xs">
                #{tag.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <Button
            variant={sticker.isLiked ? "secondary" : "ghost"}
            size="sm"
            className="gap-2"
            onClick={handleLike}
            disabled={isLiking || isUnliking}
          >
            {isLiking || isUnliking ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Heart
                  className={`h-4 w-4 ${
                    sticker.isLiked ? "fill-current" : "fill-none"
                  }`}
                />
                <span>{sticker.likeCount}</span>
              </>
            )}
          </Button>
          {sticker.url && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </Button>
          )}
        </div>

        {/* Draft indicator */}
        {!sticker.isPublished && (
          <Badge variant="outline" className="w-full justify-center">
            Draft
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
