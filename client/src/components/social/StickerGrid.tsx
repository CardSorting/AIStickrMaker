import { StickerCard } from "./StickerCard";
import { FeedFilters } from "./FeedFilters";
import { useSocialFeed } from "@/hooks/useSocialFeed";
import { Loader2 } from "lucide-react";

interface StickerGridProps {
  userId?: string;
  onDownload?: (url: string) => void;
}

export function StickerGrid({ userId, onDownload }: StickerGridProps) {
  const {
    stickers,
    categories,
    trendingTags,
    filters,
    isLoading,
    error,
    toggleCategoryFilter,
    toggleTagFilter,
    setPublishedOnly,
    clearFilters,
  } = useSocialFeed();

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        Error loading stickers: {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Filters Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-4">
          <FeedFilters
            categories={categories}
            trendingTags={trendingTags}
            selectedCategories={filters.categories || []}
            selectedTags={filters.tags || []}
            publishedOnly={filters.publishedOnly ?? true}
            onToggleCategory={toggleCategoryFilter}
            onToggleTag={toggleTagFilter}
            onSetPublishedOnly={setPublishedOnly}
            onClearFilters={clearFilters}
          />
        </div>
      </div>

      {/* Stickers Grid */}
      <div className="lg:col-span-3">
        {isLoading ? (
          <div className="flex justify-center items-center min-h-[200px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : stickers.length === 0 ? (
          <div className="text-center text-muted-foreground p-4">
            No stickers found
            {(filters.categories?.length || filters.tags?.length) && (
              <>
                <br />
                Try adjusting your filters
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {stickers.map((sticker) => (
              <StickerCard
                key={sticker.id}
                sticker={sticker}
                onDownload={onDownload}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
