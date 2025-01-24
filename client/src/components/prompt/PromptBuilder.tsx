import { PromptBuilderSelect } from "./PromptBuilderSelect";
import { PromptFormData } from "@/types/prompt";
import { promptBuilderConfig } from "@/config/promptBuilder";
import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";

interface PromptBuilderProps {
  form: UseFormReturn<PromptFormData>;
  onSubmit: () => void;
  isGenerating: boolean;
}

export const PromptBuilder = ({ form, onSubmit, isGenerating }: PromptBuilderProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <PromptBuilderSelect
        placeholder="Character or Creature"
        options={promptBuilderConfig.characters}
        onValueChange={(value) => form.setValue("character", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Facial Expression"
        options={promptBuilderConfig.expressions}
        onValueChange={(value) => form.setValue("expression", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Signature Accessory"
        options={promptBuilderConfig.accessories}
        onValueChange={(value) => form.setValue("accessory", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Visual Details"
        options={promptBuilderConfig.details}
        onValueChange={(value) => form.setValue("details", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Mood or Reaction"
        options={promptBuilderConfig.moods}
        onValueChange={(value) => form.setValue("mood", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Art Style"
        options={promptBuilderConfig.styles}
        onValueChange={(value) => form.setValue("style", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Color Scheme"
        options={promptBuilderConfig.colorSchemes}
        onValueChange={(value) => form.setValue("colorScheme", value)}
        disabled={isGenerating}
      />

      <PromptBuilderSelect
        placeholder="Background"
        options={promptBuilderConfig.backgrounds}
        onValueChange={(value) => form.setValue("background", value)}
        disabled={isGenerating}
      />

      <Button 
        type="submit" 
        className="md:col-span-2"
        disabled={isGenerating}
        onClick={onSubmit}
      >
        {isGenerating ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating</>
        ) : (
          <><Sparkles className="mr-2 h-4 w-4" /> Generate Sticker</>
        )}
      </Button>
    </div>
  );
};
