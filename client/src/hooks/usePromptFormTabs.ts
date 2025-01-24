import { PromptMode } from "@/types/prompt";
import { UseFormReturn } from "react-hook-form";
import { promptFormStyles as styles } from "../components/prompt/styles/prompt-form";

interface UsePromptFormTabsProps {
  mode: PromptMode;
  setMode: (mode: PromptMode) => void;
  form: UseFormReturn<any>;
  isGenerating: boolean;
}

export const usePromptFormTabs = (props: UsePromptFormTabsProps) => {
  const { mode, setMode, form, isGenerating } = props;

  const handleTabChange = (value: string) => {
    setMode(value as PromptMode);
  };

  const buttonState = {
    text: isGenerating ? "Generating" : "Generate",
    iconClassName: isGenerating ? styles.button.loadingIcon : styles.button.icon
  };

  return {
    currentMode: mode,
    handleTabChange,
    buttonState,
    isDisabled: isGenerating,
    formMethods: form
  } as const;
};

export type UsePromptFormTabsReturn = ReturnType<typeof usePromptFormTabs>;
