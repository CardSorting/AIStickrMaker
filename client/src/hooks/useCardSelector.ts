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

  // Watch form values for live updates
  const formValues = form.watch();
  const service = createPromptBuilderService(promptSections, formValues);

  const activeField = activeSection.fields[activeFieldIndex];

  const handleCardSelect = useCallback(async (card: PromptCard) => {
    const isBackgroundField = activeField.key === 'background';

    // For background field, set value and update form state immediately
    if (isBackgroundField) {
      console.log('Background field selected:', card.value);
      
      try {
        // Update form state for background field
        await form.setValue(activeField.key, card.value, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true
        });

        // Force form state update and validation
        await Promise.all([
          form.trigger(activeField.key),
          // Notify parent components of update
          form.handleSubmit(() => {})()
        ]);

        console.log('Updated form values:', form.getValues());
      } catch (error) {
        console.error('Error updating form:', error);
      }
      return;
    }

    // For non-background fields, proceed with normal flow
    await form.setValue(activeField.key, card.value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true
    });

    const currentSectionIndex = promptSections.findIndex(s => s.title === activeSection.title);
    const isLastField = activeFieldIndex === activeSection.fields.length - 1;
    const isLastSection = currentSectionIndex === promptSections.length - 1;

    // For other fields, use a delay before transition
    const timer = setTimeout(() => {
      // For the last field in the last section, don't transition
      if (isLastSection && isLastField) {
        return;
      }

      // Handle transitions
      if (!isLastField) {
        setActiveFieldIndex(activeFieldIndex + 1);
      } else if (!isLastSection) {
        setActiveSection(promptSections[currentSectionIndex + 1]);
        setActiveFieldIndex(0);
      }
    }, 300);

    // Cleanup timer if component unmounts
    return () => clearTimeout(timer);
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
