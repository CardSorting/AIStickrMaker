import React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Category, Tag } from "@/types/categorization";

interface FeedFiltersProps {
  categories: Category[];
  trendingTags: Tag[];
  selectedCategories: string[];
  selectedTags: string[];
  publishedOnly: boolean;
  onToggleCategory: (categoryId: string) => void;
  onToggleTag: (tagName: string) => void;
  onSetPublishedOnly: (value: boolean) => void;
  onClearFilters: () => void;
}

export function FeedFilters({
  categories,
  trendingTags,
  selectedCategories,
  selectedTags,
  publishedOnly,
  onToggleCategory,
  onToggleTag,
  onSetPublishedOnly,
  onClearFilters,
}: FeedFiltersProps) {
  const hasActiveFilters =
    selectedCategories.length > 0 || selectedTags.length > 0 || !publishedOnly;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            Clear all
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {/* Categories */}
        <div className="space-y-2">
          <h4 className="font-medium">Categories</h4>
          <ScrollArea className="h-[120px] w-full rounded-md border p-2">
            <div className="space-y-2">
              {categories.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <Badge
                    key={category.id}
                    variant={isSelected ? "default" : "outline"}
                    className="mr-2 cursor-pointer"
                    onClick={() => onToggleCategory(category.id)}
                  >
                    {category.name}
                    {isSelected && (
                      <X className="ml-1 h-3 w-3" onClick={(e) => {
                        e.stopPropagation();
                        onToggleCategory(category.id);
                      }} />
                    )}
                  </Badge>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Trending Tags */}
        <div className="space-y-2">
          <h4 className="font-medium">Trending Tags</h4>
          <ScrollArea className="h-[120px] w-full rounded-md border p-2">
            <div className="space-y-2">
              {trendingTags.map((tag) => {
                const isSelected = selectedTags.includes(tag.name);
                return (
                  <Badge
                    key={tag.id}
                    variant={isSelected ? "default" : "outline"}
                    className="mr-2 cursor-pointer"
                    onClick={() => onToggleTag(tag.name)}
                  >
                    {tag.name}
                    {tag.useCount > 0 && (
                      <span className="ml-1 text-xs">({tag.useCount})</span>
                    )}
                    {isSelected && (
                      <X className="ml-1 h-3 w-3" onClick={(e) => {
                        e.stopPropagation();
                        onToggleTag(tag.name);
                      }} />
                    )}
                  </Badge>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Published Only Toggle */}
        <div className="flex items-center justify-between">
          <label htmlFor="published-only" className="font-medium">
            Published Only
          </label>
          <Switch
            id="published-only"
            checked={publishedOnly}
            onCheckedChange={onSetPublishedOnly}
          />
        </div>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Active Filters:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((categoryId) => {
              const category = categories.find((c) => c.id === categoryId);
              if (!category) return null;
              return (
                <Badge
                  key={categoryId}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {category.name}
                  <button
                    onClick={() => onToggleCategory(categoryId)}
                    className="ml-1 rounded-full outline-none focus:ring-2 focus:ring-ring"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
            {selectedTags.map((tagName) => (
              <Badge
                key={tagName}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {tagName}
                <button
                  onClick={() => onToggleTag(tagName)}
                  className="ml-1 rounded-full outline-none focus:ring-2 focus:ring-ring"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {!publishedOnly && (
              <Badge variant="secondary">Including Drafts</Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
