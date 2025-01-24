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
  character: PromptOption[];
  expression: PromptOption[];
  accessory: PromptOption[];
  details: PromptOption[];
  mood: PromptOption[];
  style: PromptOption[];
  colorScheme: PromptOption[];
  background: PromptOption[];
}
