import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { CardSelector } from "./cards/CardSelector";
import { PromptFormData } from "@/types/prompt";
import { UseFormReturn } from "react-hook-form";
import { useCardSelector } from "@/hooks/useCardSelector";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const promptFieldColors: { [key: string]: string } = {
  character: "text-primary",
  expression: "text-secondary",
  accessory: "text-accent",
  details: "text-emerald-500",
  mood: "text-violet-500",
  style: "text-orange-500",
  colorScheme: "text-sky-500",
  background: "text-pink-500",
};


interface PromptBuilderProps {
  form: UseFormReturn<PromptFormData>;
  onSubmit: () => void;
  isGenerating: boolean;
}

export function PromptBuilder({ form, onSubmit, isGenerating }: PromptBuilderProps) {
  const {
    activeSection,
    activeField,
    handleCardSelect,
    getSelectedCard,
    isComplete,
    promptText
  } = useCardSelector({ form });

  return (
    <div className="space-y-8">
      {/* Preview & Progress */}
      <div className="p-8 bg-card rounded-xl shadow-lg border-2 border-primary/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-secondary/15 opacity-70" />
        <div className="relative">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold tracking-tight mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {activeSection.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{activeSection.description}</p>
          </div>

          <div className="relative bg-background/95 backdrop-blur-sm rounded-lg p-8 text-foreground shadow-lg border-2 border-primary/20">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-secondary/15 opacity-70 rounded-lg -z-10" />
            
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-primary/80 uppercase tracking-wider">Prompt Preview</h4>
                <span className="text-xs text-muted-foreground">
                  {activeField.key} ({Object.keys(form.getValues()).filter((key): key is keyof PromptFormData => 
                    key in form.getValues() && Boolean(form.getValues()[key as keyof PromptFormData])
                  ).length} / {(Object.keys(form.getValues()) as Array<keyof PromptFormData>).length})
                </span>
              </div>
              <p className="text-lg leading-relaxed font-medium">
                {Object.keys(promptFieldColors).reduce(
                  (promptSegments, fieldKey) => {
                    let newSegments: any[] = [];
                    promptSegments.forEach((segment) => {
                      if (typeof segment === 'string') {
                        segment.split(fieldKey).forEach((text, index, arr) => {
                          if (index < arr.length - 1) {
                            newSegments.push(text);
                            newSegments.push({ field: fieldKey });
                          } else {
                            newSegments.push(text);
                          }
                        });
                      } else {
                        newSegments.push(segment);
                      }
                    });
                    return newSegments;
                  },
                  [promptText] as any[]
                ).map((segment, index) => {
                  if (typeof segment === 'string') {
                    return segment;
                  } else {
                    const colorClass = promptFieldColors[segment.field];
                    const isCurrentActiveField = segment.field === activeField.key;
                    const hasValue = form.getValues()[segment.field as keyof PromptFormData];
                    const bgColorClass = isCurrentActiveField
                      ? "bg-primary/20"
                      : hasValue
                        ? "bg-secondary/40 border border-secondary font-semibold font-mono rounded-md" // More prominent background for previous selections
                        : "bg-muted/50";

                    return (
                      <motion.span 
                        key={index}
                        layoutId={isCurrentActiveField ? "active-segment" : undefined}
                        className={cn(
                          "px-2 py-0.5 rounded font-semibold", // Embolden the prompt field labels
                          colorClass,
                          bgColorClass
                        )}
                      >
                        <span className="inline-block">{segment.field.toUpperCase()}</span>
                      </motion.span>
                    );
                  }
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Card Selection Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeField.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="bg-card p-8 rounded-lg border shadow-sm">
            <h3 className="text-xl font-semibold mb-3 tracking-tight">{activeField.label}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">{activeField.description}</p>
          </div>

          <CardSelector
            cards={activeField.cards}
            selectedCard={getSelectedCard(activeField.key)}
            onSelect={handleCardSelect}
            disabled={isGenerating}
            theme={activeSection.theme}
          />
        </motion.div>
      </AnimatePresence>

      {/* Generate Button */}
      <Button 
        type="submit" 
        size="lg"
        className="w-full transition-all duration-500 text-lg py-6"
        disabled={isGenerating || !isComplete}
        onClick={onSubmit}
      >
        {isGenerating ? (
          <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating Sticker</>
        ) : !isComplete ? (
          "Complete all fields to generate"
        ) : (
          <><Sparkles className="mr-2 h-5 w-5" /> Generate Your Sticker!</>
        )}
      </Button>
    </div>
  );
}
