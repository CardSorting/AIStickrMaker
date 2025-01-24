import { SelectFieldState } from "@/hooks/usePromptSelectField";
import { promptBuilderSelectStyles as styles } from "../styles/prompt-builder-select";

interface SelectFieldLabelProps {
  state: SelectFieldState;
}

export const SelectFieldLabel = ({ state }: SelectFieldLabelProps) => {
  return (
    <label className={styles.label.base}>
      {state.labelText}
      {state.showDescription && state.descriptionText && (
        <span className={styles.label.description}>
          — {state.descriptionText}
        </span>
      )}
    </label>
  );
};

SelectFieldLabel.displayName = "SelectFieldLabel";
