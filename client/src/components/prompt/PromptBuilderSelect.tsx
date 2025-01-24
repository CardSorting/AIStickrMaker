import { PromptOption } from "@/types/prompt";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { promptBuilderSelectStyles as styles, selectAnimations } from "./styles/prompt-builder-select";
import { usePromptSelect } from "@/hooks/usePromptSelect";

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
    const { isSelected, handleValueChange } = usePromptSelect({ value, onValueChange });

    return (
      <motion.div className={styles.container} {...selectAnimations.container}>
        <label className={styles.label.base}>
          {placeholder}
          {description && (
            <span className={styles.label.description}>
              — {description}
            </span>
          )}
        </label>
        <Select onValueChange={handleValueChange} disabled={disabled} value={value}>
          <SelectTrigger 
            ref={ref}
            className={cn(styles.trigger.base, active && styles.trigger.active)}
          >
            <SelectValue 
              placeholder={
                <span className={styles.placeholder}>
                  <ChevronDown className={styles.chevron} />
                  Choose {placeholder.toLowerCase()}...
                </span>
              } 
            />
            {isSelected && active && (
              <motion.div 
                className={styles.activeIndicator}
                {...selectAnimations.activeIndicator}
              />
            )}
          </SelectTrigger>
          <SelectContent>
            <motion.div 
              className={styles.content}
              {...selectAnimations.content}
            >
              {options.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  className={styles.item.base}
                >
                  <span className="font-semibold">{option.label}</span>
                  {isSelected && <CheckCircle2 className={styles.item.icon} />}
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
