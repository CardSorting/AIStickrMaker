import { PromptFormData } from "@/types/prompt";
import { PromptCard, PromptField, PromptFieldKey, PromptSection } from "@/types/promptBuilder";

export class PromptBuilderService {
  private sections: PromptSection[];
  private formValues: Partial<PromptFormData>;

  constructor(sections: PromptSection[], initialValues: Partial<PromptFormData> = {}) {
    this.sections = sections;
    this.formValues = initialValues;
  }

  getCompletionProgress(): number {
    const totalFields = Object.keys(this.sections.reduce((acc, section) => {
      section.fields.forEach(field => acc[field.key] = true);
      return acc;
    }, {} as Record<PromptFieldKey, boolean>)).length;

    const filledFields = Object.values(this.formValues).filter(Boolean).length;
    return (filledFields / totalFields) * 100;
  }

  getActiveSection(): PromptSection {
    for (const section of this.sections) {
      const incompleteField = section.fields.find(field => !this.formValues[field.key]);
      if (incompleteField) {
        return section;
      }
    }
    return this.sections[this.sections.length - 1];
  }

  getActiveField(section: PromptSection): PromptField {
    for (const field of section.fields) {
      if (!this.formValues[field.key]) {
        return field;
      }
    }
    return section.fields[section.fields.length - 1];
  }

  getFieldSection(fieldKey: PromptFieldKey): PromptSection | undefined {
    return this.sections.find(section => 
      section.fields.some(field => field.key === fieldKey)
    );
  }

  updateField(key: PromptFieldKey, value: string) {
    this.formValues = {
      ...this.formValues,
      [key]: value
    };
  }

  getPromptText(): string {
    return Object.entries(this.formValues).reduce((prompt, [key, value]) => {
      const field = this.sections
        .flatMap(section => section.fields)
        .find(field => field.key === key);

      if (!field || !value) return prompt;

      return prompt.replace(`[${field.key}]`, value);
    }, this.getPromptTemplate());
  }

  private getPromptTemplate(): string {
    return "Create a sticker headshot of a [character] with a [expression] expression. " +
           "It wears a [accessory] that reflects its personality. Include [details] " +
           "around the head to emphasize the [mood]. The style should be [style]—using " +
           "[colorScheme], and [background].";
  }

  isComplete(): boolean {
    return this.getCompletionProgress() === 100;
  }

  findCardByValue(fieldKey: PromptFieldKey, value: string): PromptCard | undefined {
    const field = this.sections
      .flatMap(section => section.fields)
      .find(field => field.key === fieldKey);

    return field?.cards.find(card => card.value === value);
  }

  getAllValues(): Partial<PromptFormData> {
    return this.formValues;
  }
}

export function createPromptBuilderService(
  sections: PromptSection[],
  initialValues: Partial<PromptFormData> = {}
): PromptBuilderService {
  return new PromptBuilderService(sections, initialValues);
}
