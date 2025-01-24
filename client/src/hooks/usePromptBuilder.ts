import { useState } from "react";
import { useForm } from "react-hook-form";
import { PromptFormData, PromptMode } from "@/types/prompt";
import { buildStickerPrompt, validatePromptForm, getEmptyPromptForm } from "@/utils/promptBuilder";

interface UsePromptBuilderProps {
  onSubmit: (prompt: string) => void;
  isGenerating: boolean;
}

export const usePromptBuilder = ({ onSubmit, isGenerating }: UsePromptBuilderProps) => {
  const [mode, setMode] = useState<PromptMode>("text");
  
  const form = useForm<PromptFormData>({
    defaultValues: getEmptyPromptForm(),
  });

  const handleSubmit = (data: PromptFormData) => {
    const isBuilderMode = mode === "builder";
    if (!validatePromptForm(data, isBuilderMode)) {
      return;
    }

    const prompt = buildStickerPrompt(data, isBuilderMode);
    onSubmit(prompt);
  };

  const resetForm = () => {
    form.reset(getEmptyPromptForm());
  };

  return {
    mode,
    setMode,
    form,
    handleSubmit: form.handleSubmit(handleSubmit),
    isGenerating,
    resetForm,
  };
};
