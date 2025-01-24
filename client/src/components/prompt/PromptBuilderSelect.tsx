import { PromptOption } from "@/types/prompt";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface PromptBuilderSelectProps {
  placeholder: string;
  options: PromptOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
  value?: string;
  description?: string;
}

export const PromptBuilderSelect = forwardRef<HTMLButtonElement, PromptBuilderSelectProps>(
  ({ placeholder, options, onValueChange, disabled = false, value, description }, ref) => {
    const isSelected = Boolean(value);

    return (
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-muted-foreground">
          {placeholder}
          {description && (
            <span className="ml-1 font-normal text-xs text-muted-foreground/80">
              — {description}
            </span>
          )}
        </label>
        <Select onValueChange={onValueChange} disabled={disabled} value={value}>
          <SelectTrigger 
            ref={ref}
            className={cn(
              "w-full transition-all duration-200 min-h-[2.75rem]",
              "bg-gradient-to-r from-transparent to-transparent hover:from-primary/5 hover:to-primary/5",
              "data-[state=open]:from-primary/5 data-[state=open]:to-primary/5",
              isSelected && "border-primary/20 ring-1 ring-primary/20"
            )}
          >
            <SelectValue 
              placeholder={
                <span className="text-muted-foreground/70 flex items-center gap-2">
                  <ChevronDown className="h-4 w-4" />
                  Choose {placeholder.toLowerCase()}...
                </span>
              } 
            />
          </SelectTrigger>
          <SelectContent>
            <div className="p-2">
              {options.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  className="rounded-md transition-colors hover:bg-muted focus:bg-muted"
                >
                  {option.label}
                </SelectItem>
              ))}
            </div>
          </SelectContent>
        </Select>
      </div>
    );
  }
);

PromptBuilderSelect.displayName = "PromptBuilderSelect";
