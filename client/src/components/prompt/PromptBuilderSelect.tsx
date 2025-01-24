import { PromptOption } from "@/types/prompt";
import { Select } from "@/components/ui/select";
import { forwardRef } from "react";
import { motion } from "framer-motion";
import { promptBuilderSelectStyles as styles } from "./styles/prompt-builder-select";
import { selectAnimations } from "./select/animations";
import { usePromptSelectField } from "@/hooks/usePromptSelectField";
import { SelectContent } from "./select/SelectContent";
import { SelectTrigger } from "./select/SelectTrigger";
import { SelectFieldLabel } from "./select/SelectFieldLabel";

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
    const { state, isDisabled } = usePromptSelectField({
      value,
      onValueChange,
      placeholder,
      description,
      options,
      disabled,
      active
    });

    return (
      <motion.div className={styles.container} {...selectAnimations.container}>
        <SelectFieldLabel state={state} />
        <Select onValueChange={onValueChange} disabled={isDisabled} value={value}>
          <SelectTrigger 
            ref={ref}
            active={active}
            disabled={isDisabled}
            isSelected={state.isSelected}
            placeholderText={state.placeholderText}
          />
          <SelectContent 
            options={options}
            isSelected={state.isSelected}
          />
        </Select>
      </motion.div>
    );
  }
);

PromptBuilderSelect.displayName = "PromptBuilderSelect";
