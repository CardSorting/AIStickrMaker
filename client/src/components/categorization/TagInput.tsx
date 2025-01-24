import React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tag } from "@/types/categorization";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface TagInputProps {
  selectedTags: Tag[];
  suggestedTags: Tag[];
  onAddTag: (tagName: string) => void;
  onRemoveTag: (tag: Tag) => void;
  onSearch: (query: string) => void;
}

export function TagInput({
  selectedTags,
  suggestedTags,
  onAddTag,
  onRemoveTag,
  onSearch,
}: TagInputProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue) {
      e.preventDefault();
      onAddTag(inputValue.trim());
      setInputValue("");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    onSearch(value);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {selectedTags.map((tag) => (
          <Badge
            key={tag.id}
            variant="secondary"
            className="flex items-center gap-1"
          >
            {tag.name}
            <button
              onClick={() => onRemoveTag(tag)}
              className="ml-1 rounded-full outline-none focus:ring-2 focus:ring-ring"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Input
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Add tags..."
            className="w-full"
          />
        </PopoverTrigger>
        {suggestedTags.length > 0 && (
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput placeholder="Search tags..." />
              <CommandEmpty>No tags found.</CommandEmpty>
              <CommandGroup heading="Suggested Tags">
                {suggestedTags.map((tag) => (
                  <CommandItem
                    key={tag.id}
                    onSelect={() => {
                      onAddTag(tag.name);
                      setInputValue("");
                      setOpen(false);
                    }}
                  >
                    <span>{tag.name}</span>
                    {tag.useCount > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {tag.useCount}
                      </Badge>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </Command>
          </PopoverContent>
        )}
      </Popover>
      <p className="text-xs text-muted-foreground">
        Press enter to add a new tag or select from suggestions
      </p>
    </div>
  );
}
