import React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CategorySelector } from "./CategorySelector";
import { TagInput } from "./TagInput";
import { Category, Tag, CuratedSticker } from "@/types/categorization";
import { useToast } from "@/hooks/use-toast";

interface StickerCurationModalProps {
  sticker: CuratedSticker;
  isOpen: boolean;
  onClose: () => void;
  onPublish: () => void;
  categories: Category[];
  suggestedTags: Tag[];
  onAddCategory: (category: Category) => void;
  onRemoveCategory: (category: Category) => void;
  onAddTag: (tagName: string) => void;
  onRemoveTag: (tag: Tag) => void;
  onSearchTags: (query: string) => void;
}

export function StickerCurationModal({
  sticker,
  isOpen,
  onClose,
  onPublish,
  categories,
  suggestedTags,
  onAddCategory,
  onRemoveCategory,
  onAddTag,
  onRemoveTag,
  onSearchTags,
}: StickerCurationModalProps) {
  const { toast } = useToast();
  const [isPublishing, setIsPublishing] = React.useState(false);

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      await onPublish();
      toast({
        title: "Success",
        description: "Your sticker has been published to the feed!",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to publish sticker. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Curate Your Sticker</DialogTitle>
          <DialogDescription>
            Add categories and tags to help others discover your sticker.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <h4 className="font-medium">Preview</h4>
            <div className="flex justify-center p-4 bg-muted rounded-lg">
              {sticker.url && (
                <img
                  src={sticker.url}
                  alt={sticker.prompt}
                  className="w-32 h-32 object-contain"
                />
              )}
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Categories</h4>
            <CategorySelector
              categories={categories}
              selectedCategories={sticker.categories}
              onSelect={onAddCategory}
              onDeselect={onRemoveCategory}
            />
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Tags</h4>
            <TagInput
              selectedTags={sticker.tags}
              suggestedTags={suggestedTags}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
              onSearch={onSearchTags}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Save as Draft
          </Button>
          <Button onClick={handlePublish} disabled={isPublishing}>
            {isPublishing ? "Publishing..." : "Publish to Feed"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
