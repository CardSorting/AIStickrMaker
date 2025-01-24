import { PromptBuilderSelect } from "./PromptBuilderSelect";
import { PromptFormData } from "@/types/prompt";
import { promptBuilderConfig } from "@/config/promptBuilder";
import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef } from "react";

interface PromptBuilderProps {
  form: UseFormReturn<PromptFormData>;
  onSubmit: () => void;
  isGenerating: boolean;
}

interface SelectRefs {
  [key: string]: HTMLButtonElement | null;
}

export const PromptBuilder = ({ form, onSubmit, isGenerating }: PromptBuilderProps) => {
  const values = form.watch();
  const selectRefs = useRef<SelectRefs>({});
  
  const renderPromptSegment = (field: keyof PromptFormData, value: string | undefined, placeholder: string) => (
    <span 
      className={cn(
        "px-1 py-0.5 rounded mx-1 font-medium",
        value 
          ? "bg-primary/20 text-primary" 
          : "bg-muted text-muted-foreground cursor-pointer hover:bg-muted/80"
      )}
      onClick={() => selectRefs.current[field]?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          selectRefs.current[field]?.click();
        }
      }}
    >
      {value || placeholder}
    </span>
  );

  return (
    <div className="space-y-6">
      <div className="p-4 bg-muted/30 rounded-lg">
        <p className="text-lg leading-relaxed text-center">
          Create a sticker headshot of a
          {renderPromptSegment("character", values.character, "[character]")}
          with a
          {renderPromptSegment("expression", values.expression, "[expression]")}
          expression. It wears a
          {renderPromptSegment("accessory", values.accessory, "[accessory]")}
          that reflects its personality. Include
          {renderPromptSegment("details", values.details, "[visual details]")}
          around the head to emphasize the
          {renderPromptSegment("mood", values.mood, "[mood]")}
          . The style should be
          {renderPromptSegment("style", values.style, "[style]")}
          —using
          {renderPromptSegment("colorScheme", values.colorScheme, "[colors]")}
          , and
          {renderPromptSegment("background", values.background, "[background]")}
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PromptBuilderSelect
          ref={(el) => selectRefs.current.character = el}
          placeholder="Character or Creature"
          options={promptBuilderConfig.characters}
          onValueChange={(value) => form.setValue("character", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.expression = el}
          placeholder="Facial Expression"
          options={promptBuilderConfig.expressions}
          onValueChange={(value) => form.setValue("expression", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.accessory = el}
          placeholder="Signature Accessory"
          options={promptBuilderConfig.accessories}
          onValueChange={(value) => form.setValue("accessory", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.details = el}
          placeholder="Visual Details"
          options={promptBuilderConfig.details}
          onValueChange={(value) => form.setValue("details", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.mood = el}
          placeholder="Mood or Reaction"
          options={promptBuilderConfig.moods}
          onValueChange={(value) => form.setValue("mood", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.style = el}
          placeholder="Art Style"
          options={promptBuilderConfig.styles}
          onValueChange={(value) => form.setValue("style", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.colorScheme = el}
          placeholder="Color Scheme"
          options={promptBuilderConfig.colorSchemes}
          onValueChange={(value) => form.setValue("colorScheme", value)}
          disabled={isGenerating}
        />

        <PromptBuilderSelect
          ref={(el) => selectRefs.current.background = el}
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
    </div>
  );
};
