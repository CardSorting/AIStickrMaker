import { PromptFormData } from "@/types/prompt";
import { PromptFieldKey } from "@/types/promptBuilder";
import { UseFormReturn } from "react-hook-form";

interface UsePromptProgressProps {
  form: UseFormReturn<PromptFormData>;
}

export const promptFieldColors: Record<string, string> = {
  character: "text-primary",
  expression: "text-secondary",
  accessory: "text-accent",
  details: "text-emerald-500",
  mood: "text-violet-500",
  style: "text-orange-500",
  colorScheme: "text-sky-500",
  background: "text-pink-500",
};

export const usePromptProgress = ({ form }: UsePromptProgressProps) => {
  const getCompletedFieldsCount = () => {
    return Object.keys(form.getValues())
      .filter(key => key !== 'prompt')
      .filter((key): key is keyof PromptFormData => 
        key in form.getValues() && Boolean(form.getValues()[key as keyof PromptFormData])
      ).length;
  };

  const getTotalFieldsCount = () => {
    // Filter out the 'prompt' field to only count card selection fields
    return Object.keys(form.getValues()).filter(key => key !== 'prompt').length;
  };

  const getProgress = () => {
    return (getCompletedFieldsCount() / getTotalFieldsCount()) * 100;
  };

  const getFieldValue = (fieldKey: PromptFieldKey) => {
    return form.getValues()[fieldKey];
  };

  const formatPromptSegment = (segment: string, index: number, activeFieldKey: string) => {
    // If index is odd, it's a field placeholder
    if (index % 2 === 1) {
      const fieldKey = segment.toLowerCase() as PromptFieldKey;
      const isCurrentActiveField = fieldKey === activeFieldKey;
      const hasValue = Boolean(getFieldValue(fieldKey));

      return {
        type: 'field' as const,
        key: fieldKey,
        isActive: isCurrentActiveField,
        hasValue,
        value: getFieldValue(fieldKey),
        color: promptFieldColors[fieldKey]
      };
    }

    // Regular text segment
    return segment ? {
      type: 'text' as const,
      content: segment
    } : null;
  };

  const parsePromptText = (promptText: string, activeFieldKey: string) => {
    return promptText.split(/\{([^}]+)\}/).map((segment, index) => 
      formatPromptSegment(segment, index, activeFieldKey)
    ).filter(Boolean);
  };

  return {
    getCompletedFieldsCount,
    getTotalFieldsCount,
    getProgress,
    getFieldValue,
    parsePromptText
  };
};

export type UsePromptProgressReturn = ReturnType<typeof usePromptProgress>;
