import { PromptOption } from "@/types/prompt";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { forwardRef } from "react";

interface PromptBuilderSelectProps {
  placeholder: string;
  options: PromptOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
  value?: string;
}

export const PromptBuilderSelect = forwardRef<HTMLButtonElement, PromptBuilderSelectProps>(
  ({ placeholder, options, onValueChange, disabled = false, value }, ref) => {
    return (
      <Select onValueChange={onValueChange} disabled={disabled} value={value}>
        <SelectTrigger ref={ref}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }
);

PromptBuilderSelect.displayName = "PromptBuilderSelect";
