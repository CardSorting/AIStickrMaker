import { useCallback, useState } from "react";
import { PromptCard, PromptSection, PromptFieldKey } from "@/types/promptBuilder";
import { PromptFormData } from "@/types/prompt";
import { createPromptBuilderService } from "@/services/promptBuilder";
import { promptSections } from "@/config/promptBuilderCards";
import { UseFormReturn } from "react-hook-form";

interface UseCardSelectorProps {
  form: UseFormReturn<PromptFormData>;
}

export function useCardSelector({ form }: UseCardSelectorProps) {
  const [activeSection, setActiveSection] = useState<PromptSection>(promptSections[0]);
  const [activeFieldIndex, setActiveFieldIndex] = useState(0);

  const service = createPromptBuilderService(promptSections, form.getValues());

  const activeField = activeSection.fields[activeFieldIndex];

  const handleCardSelect = useCallback((card: PromptCard) => {
    // First set the form value
    form.setValue(activeField.key, card.value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true
    });

    const currentSectionIndex = promptSections.findIndex(s => s.title === activeSection.title);
    const isLastSection = currentSectionIndex === promptSections.length - 1;
    const isLastField = activeFieldIndex === activeSection.fields.length - 1;

    // For the final card in the final section, just set the value without transitioning
    if (isLastSection && isLastField) {
      return;
    }

    // Use setTimeout to ensure the form value is set before transitioning
    setTimeout(() => {
      if (activeFieldIndex < activeSection.fields.length - 1) {
        setActiveFieldIndex(activeFieldIndex + 1);
      } else if (currentSectionIndex < promptSections.length - 1) {
        setActiveSection(promptSections[currentSectionIndex + 1]);
        setActiveFieldIndex(0);
      }
    }, 0);
  }, [activeField, activeFieldIndex, activeSection, form, promptSections]);

  const getSelectedCard = useCallback((fieldKey: PromptFieldKey) => {
    const value = form.getValues(fieldKey);
    if (!value) return undefined;

    const section = service.getFieldSection(fieldKey);
    if (!section) return undefined;

    const field = section.fields.find(f => f.key === fieldKey);
    return field?.cards.find(card => card.value === value);
  }, [form, service]);

  const navigateToField = useCallback((fieldKey: PromptFieldKey) => {
    const sectionIndex = promptSections.findIndex(section => 
      section.fields.some(field => field.key === fieldKey)
    );
    
    if (sectionIndex === -1) return;

    const section = promptSections[sectionIndex];
    const fieldIndex = section.fields.findIndex(field => field.key === fieldKey);

    setActiveSection(section);
    setActiveFieldIndex(fieldIndex);
  }, []);

  const isComplete = service.isComplete();
  const completionProgress = service.getCompletionProgress();

  return {
    activeSection,
    activeField,
    handleCardSelect,
    getSelectedCard,
    navigateToField,
    isComplete,
    completionProgress,
    promptText: service.getPromptText()
  };
}
