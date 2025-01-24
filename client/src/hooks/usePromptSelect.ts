import { useState, useCallback } from 'react';

interface UsePromptSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
}

export const usePromptSelect = ({ value, onValueChange }: UsePromptSelectProps) => {
  const isSelected = Boolean(value);

  const handleValueChange = useCallback((newValue: string) => {
    onValueChange(newValue);
  }, [onValueChange]);

  return {
    isSelected,
    handleValueChange
  };
};

export type UsePromptSelectReturn = ReturnType<typeof usePromptSelect>;
