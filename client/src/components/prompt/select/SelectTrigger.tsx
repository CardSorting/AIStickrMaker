import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { SelectTrigger as UISelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { promptBuilderSelectStyles as styles } from "../styles/prompt-builder-select";
import { selectAnimations } from "./animations";
import { ForwardedRef, forwardRef } from "react";

interface SelectTriggerProps {
  active?: boolean;
  disabled?: boolean;
  isSelected?: boolean;
  placeholderText: string;
}

export const SelectTrigger = forwardRef(({ 
  active, 
  disabled, 
  isSelected,
  placeholderText 
}: SelectTriggerProps, ref: ForwardedRef<HTMLButtonElement>) => {
  return (
    <UISelectTrigger 
      ref={ref}
      className={cn(styles.trigger.base, active && styles.trigger.active)}
      disabled={disabled}
    >
      <SelectValue 
        placeholder={
          <span className={styles.placeholder}>
            <ChevronDown className={styles.chevron} />
            {placeholderText}
          </span>
        } 
      />
      {isSelected && active && (
        <motion.div 
          className={styles.activeIndicator}
          {...selectAnimations.activeIndicator}
        />
      )}
    </UISelectTrigger>
  );
});

SelectTrigger.displayName = "SelectTrigger";
