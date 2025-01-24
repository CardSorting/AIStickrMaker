import { PromptFormData } from "@/types/prompt";

export const buildStickerPrompt = (data: PromptFormData, isBuilderMode: boolean): string => {
  if (!isBuilderMode) return data.prompt;

  return `Create a sticker headshot of a ${data.character} with a ${data.expression} expression. It wears a ${data.accessory} that reflects its personality. Include ${data.details} around the head to emphasize the ${data.mood}. The style should be ${data.style}—using ${data.colorScheme}, and ${data.background}`;
};

export const validatePromptForm = (data: PromptFormData, isBuilderMode: boolean): boolean => {
  if (!isBuilderMode) {
    return data.prompt.length > 0;
  }

  return Boolean(
    data.character &&
    data.expression &&
    data.accessory &&
    data.details &&
    data.mood &&
    data.style &&
    data.colorScheme &&
    data.background
  );
};

export const getEmptyPromptForm = (): PromptFormData => ({
  prompt: "",
  character: "",
  expression: "",
  accessory: "",
  details: "",
  mood: "",
  style: "",
  colorScheme: "",
  background: "",
});
