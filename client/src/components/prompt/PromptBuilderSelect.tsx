import { PromptOption } from "@/types/prompt";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface PromptBuilderSelectProps {
  placeholder: string;
  options: PromptOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
  value?: string;
  description?: string;
  active?: boolean;
}

export const PromptBuilderSelect = forwardRef<HTMLButtonElement, PromptBuilderSelectProps>(
  ({ placeholder, options, onValueChange, disabled = false, value, description, active }, ref) => {
    const isSelected = Boolean(value);

    return (
      <motion.div 
        className="space-y-1.5"
        layout
      >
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
              "bg-background rounded-md p-3 relative border",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              "cursor-pointer hover:bg-accent hover:text-accent-foreground",
              active && "ring-2 ring-primary ring-offset-1 shadow-lg"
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
             {isSelected && active && (
              <motion.div 
                layoutId="active-indicator"
                className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-primary shadow-md" />
            )}
          </SelectTrigger>
          <SelectContent>
            <motion.div 
              className="p-2"
              layout
            >
              {options.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  className="rounded-md transition-colors hover:bg-muted focus:bg-muted flex items-center justify-between"
                >
                  <span className="font-semibold">{option.label}</span>
                   {isSelected && <CheckCircle2 className="w-4 h-4 ml-2 text-primary animate-in fade-in zoom-in" />}
                </SelectItem>
              ))}
            </motion.div>
          </SelectContent>
        </Select>
      </motion.div>
    );
  }
);

PromptBuilderSelect.displayName = "PromptBuilderSelect";
