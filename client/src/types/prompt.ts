export interface PromptFormData {
  prompt: string;
  character: string;
  expression: string;
  accessory: string;
  details: string;
  mood: string;
  style: string;
  colorScheme: string;
  background: string;
}

export type PromptMode = "text" | "builder";

export interface PromptOption {
  value: string;
  label: string;
}

export interface PromptBuilderConfig {
  characters: PromptOption[];
  expressions: PromptOption[];
  accessories: PromptOption[];
  details: PromptOption[];
  moods: PromptOption[];
  styles: PromptOption[];
  colorSchemes: PromptOption[];
  backgrounds: PromptOption[];
}
