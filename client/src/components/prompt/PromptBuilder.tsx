import { PromptBuilderSelect } from "./PromptBuilderSelect";
import { PromptFormData } from "@/types/prompt";
import { promptBuilderConfig } from "@/config/promptBuilder";
import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface PromptBuilderProps {
  form: UseFormReturn<PromptFormData>;
  onSubmit: () => void;
  isGenerating: boolean;
}

interface SelectRefs {
  [key: string]: HTMLButtonElement | null;
}

type ConfigKey = keyof typeof promptBuilderConfig;

export const PromptBuilder = ({ form, onSubmit, isGenerating }: PromptBuilderProps) => {
  const values = form.watch();
  const selectRefs = useRef<SelectRefs>({});

  const getCompletionProgress = () => {
    const totalFields = Object.keys(values).length - 1; // Exclude 'prompt' field
    const filledFields = Object.entries(values).filter(([key, value]) => key !== 'prompt' && value).length;
    return (filledFields / totalFields) * 100;
  };
  
  const renderPromptSegment = (field: keyof PromptFormData, value: string | undefined, placeholder: string) => {
    const isSelected = Boolean(value);
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span 
            className={cn(
              "px-2 py-1 rounded-md mx-1 font-medium transition-all duration-200",
              isSelected 
                ? "bg-primary/20 text-primary ring-2 ring-primary/20" 
                : "bg-muted text-muted-foreground cursor-pointer hover:bg-muted/80 hover:scale-105"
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
            {isSelected && <CheckCircle2 className="inline-block ml-1 w-4 h-4" />}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p>Click to {isSelected ? "change" : "select"} {field.replace(/([A-Z])/g, " $1").toLowerCase()}</p>
        </TooltipContent>
      </Tooltip>
    );
  };

  const sections = [
    {
      title: "Character Creation",
      fields: [
        { key: "character" as keyof PromptFormData, label: "Character or Creature" },
        { key: "expression" as keyof PromptFormData, label: "Facial Expression" },
        { key: "accessory" as keyof PromptFormData, label: "Signature Accessory" }
      ]
    },
    {
      title: "Visual Elements",
      fields: [
        { key: "details" as keyof PromptFormData, label: "Visual Details" },
        { key: "mood" as keyof PromptFormData, label: "Mood or Reaction" }
      ]
    },
    {
      title: "Art Style & Colors",
      fields: [
        { key: "style" as keyof PromptFormData, label: "Art Style" },
        { key: "colorScheme" as keyof PromptFormData, label: "Color Scheme" },
        { key: "background" as keyof PromptFormData, label: "Background" }
      ]
    }
  ];

  return (
    <div className="space-y-8">
      <div className="p-6 bg-card rounded-lg shadow-sm border">
        <div className="flex items-center gap-4 mb-4">
          <Progress value={getCompletionProgress()} className="h-2" />
          <span className="text-sm text-muted-foreground whitespace-nowrap">
            {Math.round(getCompletionProgress())}% complete
          </span>
        </div>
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

      <div className="space-y-8">
        {sections.map((section) => (
          <div key={section.title} className="space-y-4">
            <h3 className="text-lg font-semibold text-primary/80">{section.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.fields.map((field) => (
                <PromptBuilderSelect
                  key={field.key}
                  ref={(el) => selectRefs.current[field.key] = el}
                  placeholder={field.label}
                  options={promptBuilderConfig[field.key as ConfigKey]}
                  onValueChange={(value) => form.setValue(field.key, value)}
                  disabled={isGenerating}
                  value={values[field.key]}
                />
              ))}
            </div>
          </div>
        ))}

        <Button 
          type="submit" 
          className="w-full"
          disabled={isGenerating || getCompletionProgress() < 100}
          onClick={onSubmit}
        >
          {isGenerating ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating</>
          ) : getCompletionProgress() < 100 ? (
            "Complete all fields to generate"
          ) : (
            <><Sparkles className="mr-2 h-4 w-4" /> Generate Sticker</>
          )}
        </Button>
      </div>
    </div>
  );
};
