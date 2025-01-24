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
type BuilderField = Exclude<keyof PromptFormData, 'prompt'>;

const sectionStyles = {
  "Character Creation": {
    gradient: "from-pink-500/20 to-purple-500/20",
    segment: {
      selected: "bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-700 dark:text-pink-300 ring-pink-500/30",
      hover: "hover:bg-gradient-to-r hover:from-pink-500/10 hover:to-purple-500/10"
    },
    description: "Start by defining your sticker's main character and their appearance"
  },
  "Visual Elements": {
    gradient: "from-blue-500/20 to-cyan-500/20",
    segment: {
      selected: "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-700 dark:text-blue-300 ring-blue-500/30",
      hover: "hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-cyan-500/10"
    },
    description: "Add visual details and set the emotional tone"
  },
  "Art Style & Colors": {
    gradient: "from-orange-500/20 to-yellow-500/20",
    segment: {
      selected: "bg-gradient-to-r from-orange-500/20 to-yellow-500/20 text-orange-700 dark:text-orange-300 ring-orange-500/30",
      hover: "hover:bg-gradient-to-r hover:from-orange-500/10 hover:to-yellow-500/10"
    },
    description: "Choose the artistic style and color scheme"
  }
};

const fieldDescriptions: Record<BuilderField, string> = {
  character: "Choose the main character for your sticker",
  expression: "Select how your character is feeling",
  accessory: "Add a unique item that matches their personality",
  details: "Pick decorative elements to enhance the design",
  mood: "Set the overall emotional atmosphere",
  style: "Choose how your sticker should be drawn",
  colorScheme: "Pick a color palette that fits the mood",
  background: "Select what appears behind your character"
};

export const PromptBuilder = ({ form, onSubmit, isGenerating }: PromptBuilderProps) => {
  const values = form.watch();
  const selectRefs = useRef<SelectRefs>({});

  const sections = [
    {
      title: "Character Creation",
      fields: [
        { key: "character" as BuilderField, label: "Character or Creature" },
        { key: "expression" as BuilderField, label: "Facial Expression" },
        { key: "accessory" as BuilderField, label: "Signature Accessory" }
      ]
    },
    {
      title: "Visual Elements",
      fields: [
        { key: "details" as BuilderField, label: "Visual Details" },
        { key: "mood" as BuilderField, label: "Mood or Reaction" }
      ]
    },
    {
      title: "Art Style & Colors",
      fields: [
        { key: "style" as BuilderField, label: "Art Style" },
        { key: "colorScheme" as BuilderField, label: "Color Scheme" },
        { key: "background" as BuilderField, label: "Background" }
      ]
    }
  ];

  const getCompletionProgress = () => {
    const totalFields = Object.keys(values).length - 1;
    const filledFields = Object.entries(values).filter(([key, value]) => key !== 'prompt' && value).length;
    return (filledFields / totalFields) * 100;
  };

  const getActiveSection = () => {
    for (const section of sections) {
      const incompleteField = section.fields.find(field => !values[field.key]);
      if (incompleteField) {
        return section.title;
      }
    }
    return sections[sections.length - 1].title;
  };

  const getActiveField = (section: typeof sections[0]) => {
    for (const field of section.fields) {
      if (!values[field.key]) {
        return field;
      }
    }
    return section.fields[section.fields.length - 1];
  };

  const getFieldSection = (field: keyof PromptFormData) => {
    for (const section of sections) {
      if (section.fields.some(f => f.key === field)) {
        return section.title as keyof typeof sectionStyles;
      }
    }
    return "Character Creation";
  };
  
  const renderPromptSegment = (field: BuilderField, value: string | undefined, placeholder: string) => {
    const isSelected = Boolean(value);
    const section = getFieldSection(field);
    const sectionStyle = sectionStyles[section];

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span 
            className={cn(
              "px-2 py-1.5 rounded-md mx-1.5 font-medium transition-all duration-300",
              "border border-transparent hover:shadow-lg",
              isSelected 
                ? sectionStyle.segment.selected
                : cn("bg-muted/50 text-muted-foreground cursor-pointer", sectionStyle.segment.hover)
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

  const activeSection = getActiveSection();

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <div className="p-6 bg-card rounded-lg shadow-sm border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-50" />
          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 space-y-1">
                <Progress 
                  value={getCompletionProgress()} 
                  className="h-2.5 bg-gradient-to-r from-pink-500/20 via-blue-500/20 to-orange-500/20" 
                />
                <div className="flex justify-between text-xs">
                  <span className="text-pink-600 dark:text-pink-400 font-medium">Character</span>
                  <span className="text-blue-600 dark:text-blue-400 font-medium">Elements</span>
                  <span className="text-orange-600 dark:text-orange-400 font-medium">Style</span>
                </div>
              </div>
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
          {sections.map((section, index) => {
            const sectionStyle = sectionStyles[section.title as keyof typeof sectionStyles];
            const isActive = section.title === activeSection;

            if (!isActive) return null;

            const activeField = getActiveField(section);

            return (
              <div 
                key={section.title}
                className={cn(
                  "rounded-lg transition-colors duration-300 p-6 relative animate-in fade-in slide-in-from-bottom-4",
                  "before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-r",
                  section.title === "Character Creation" && "before:from-pink-500/5 before:to-purple-500/5",
                  section.title === "Visual Elements" && "before:from-blue-500/5 before:to-cyan-500/5",
                  section.title === "Art Style & Colors" && "before:from-orange-500/5 before:to-yellow-500/5",
                  index > 0 && "border-t border-muted"
                )}
              >
                <div className="relative">
                  <div className="mb-6">
                    <h3 className={cn(
                      "text-lg md:text-xl font-semibold bg-gradient-to-r bg-clip-text text-transparent",
                      section.title === "Character Creation" && "from-pink-600 to-purple-600",
                      section.title === "Visual Elements" && "from-blue-600 to-cyan-600",
                      section.title === "Art Style & Colors" && "from-orange-600 to-yellow-600"
                    )}>
                      {section.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{sectionStyle.description}</p>
                  </div>
                  <div className="grid md:grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
                    <PromptBuilderSelect
                      key={activeField.key}
                      ref={(el) => selectRefs.current[activeField.key] = el}
                      placeholder={activeField.label}
                      description={fieldDescriptions[activeField.key]}
                      options={promptBuilderConfig[activeField.key as ConfigKey]}
                      onValueChange={(value) => form.setValue(activeField.key, value)}
                      disabled={isGenerating}
                      value={values[activeField.key]}
                    />
                  </div>
                </div>
              </div>
            );
          })}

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
