import { PromptBuilderSelect } from "./PromptBuilderSelect";
import { PromptFormData } from "@/types/prompt";
import { promptBuilderConfig } from "@/config/promptBuilder";
import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";

interface PromptBuilderProps {
  form: UseFormReturn<PromptFormData>;
  onSubmit: () => void;
  isGenerating: boolean;
}

interface SelectRefs {
  [key: string]: HTMLButtonElement | null;
}

type ConfigKey = keyof typeof promptBuilderConfig;

const sectionColors = {
  "Character Creation": "from-pink-500/20 to-purple-500/20",
  "Visual Elements": "from-blue-500/20 to-cyan-500/20",
  "Art Style & Colors": "from-orange-500/20 to-yellow-500/20"
};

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
              "px-2 py-1.5 rounded-md mx-1.5 font-medium transition-all duration-300",
              "border border-transparent hover:shadow-lg",
              isSelected 
                ? "bg-primary/20 text-primary ring-2 ring-primary/20 hover:ring-primary/40 hover:bg-primary/30" 
                : "bg-muted text-muted-foreground cursor-pointer hover:bg-muted/80 hover:scale-105 hover:border-muted-foreground/20"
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
            {isSelected && <CheckCircle2 className="inline-block ml-1.5 w-4 h-4 animate-in fade-in zoom-in" />}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" align="center" sideOffset={4}>
          <p className="text-sm">Click to {isSelected ? "change" : "select"} {field.replace(/([A-Z])/g, " $1").toLowerCase()}</p>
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
    <TooltipProvider>
      <div className="space-y-8">
        <div className="p-6 bg-card rounded-lg shadow-sm border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-50" />
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <Progress value={getCompletionProgress()} className="h-2.5 bg-muted" />
              <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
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
        </div>

        <div className="space-y-8">
          {sections.map((section) => (
            <div 
              key={section.title} 
              className={cn(
                "space-y-4 p-6 rounded-lg bg-gradient-to-br transition-colors duration-300",
                sectionColors[section.title as keyof typeof sectionColors]
              )}
            >
              <h3 className="text-lg font-semibold text-foreground">
                {section.title}
              </h3>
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
            size="lg"
            className={cn(
              "w-full transition-all duration-500",
              getCompletionProgress() === 100 && "animate-pulse"
            )}
            disabled={isGenerating || getCompletionProgress() < 100}
            onClick={onSubmit}
          >
            {isGenerating ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating Sticker</>
            ) : getCompletionProgress() < 100 ? (
              "Complete all fields to generate"
            ) : (
              <><Sparkles className="mr-2 h-5 w-5" /> Generate Your Sticker!</>
            )}
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
};
