import type { SocialSticker } from "@/types/social";
import { StickerCard } from "./StickerCard";

interface StickerGridProps {
  stickers: SocialSticker[];
  onDownload?: (url: string) => void;
}

export function StickerGrid({ stickers, onDownload }: StickerGridProps) {
  if (!stickers.length) {
    return (
      <div className="text-center py-12 bg-background rounded-lg border">
        <h3 className="text-lg font-semibold mb-2">No stickers yet</h3>
        <p className="text-muted-foreground">
          When stickers are created, they'll appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {stickers.map((sticker) => (
        <StickerCard
          key={sticker.id}
          sticker={sticker}
          onDownload={onDownload}
        />
      ))}
    </div>
  );
}
