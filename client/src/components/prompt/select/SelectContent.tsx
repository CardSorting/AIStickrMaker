import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { SelectContent as UISelectContent, SelectItem } from "@/components/ui/select";
import { promptBuilderSelectStyles as styles } from "../styles/prompt-builder-select";
import { selectAnimations } from "./animations";
import { PromptOption } from "@/types/prompt";

interface SelectContentProps {
  options: PromptOption[];
  isSelected: boolean;
}

export const SelectContent = ({ options, isSelected }: SelectContentProps) => {
  return (
    <UISelectContent>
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
    </UISelectContent>
  );
};

SelectContent.displayName = "SelectContent";
