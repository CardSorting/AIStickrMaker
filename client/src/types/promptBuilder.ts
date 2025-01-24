import { PromptFormData, PromptOption } from "./prompt";

export type PromptFieldKey = Exclude<keyof PromptFormData, 'prompt'>;

export interface PromptCard extends PromptOption {
  id: string;
  description?: string;
  icon?: string;
  image?: string;
  category?: string;
}

export interface PromptField {
  key: PromptFieldKey;
  label: string;
  description: string;
  cards: PromptCard[];
}

export interface PromptSection {
  title: string;
  description: string;
  theme: SectionTheme;
  fields: PromptField[];
}

export interface SectionTheme {
  gradient: string;
  segment: {
    selected: string;
    hover: string;
  };
  colors: {
    text: {
      base: string;
      dark: string;
    };
    gradient: {
      from: string;
      to: string;
      foreground: string;
    };
    border: string;
  };
}

export interface CardSelectorProps {
  cards: PromptCard[];
  selectedCard?: PromptCard;
  onSelect: (card: PromptCard) => void;
  disabled?: boolean;
  theme: SectionTheme;
  animate?: boolean;
}
