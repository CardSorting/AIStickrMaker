import { PromptOption } from "@/types/prompt";
import { useState, useCallback } from "react";

interface UsePromptSelectFieldProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  description?: string;
  options: PromptOption[];
  disabled?: boolean;
  active?: boolean;
}

export interface SelectFieldState {
  isSelected: boolean;
  showDescription: boolean;
  labelText: string;
  descriptionText: string | undefined;
  placeholderText: string;
}

export const usePromptSelectField = ({
  value,
  placeholder,
  description,
  disabled = false
}: UsePromptSelectFieldProps) => {
  const isSelected = Boolean(value);
  const [showDescription, setShowDescription] = useState(true);

  const toggleDescription = useCallback(() => {
    setShowDescription(prev => !prev);
  }, []);

  const getLabelText = useCallback(() => {
    return placeholder;
  }, [placeholder]);

  const getDescriptionText = useCallback(() => {
    return description;
  }, [description]);

  const getPlaceholderText = useCallback(() => {
    return `Choose ${placeholder.toLowerCase()}...`;
  }, [placeholder]);

  const state: SelectFieldState = {
    isSelected,
    showDescription,
    labelText: getLabelText(),
    descriptionText: getDescriptionText(),
    placeholderText: getPlaceholderText()
  };

  return {
    state,
    isDisabled: disabled,
    toggleDescription
  };
};
