import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { CardSelector } from "./cards/CardSelector";
import { PromptFormData } from "@/types/prompt";
import { PromptFieldKey } from "@/types/promptBuilder";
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
    <TooltipProvider>
      <div className="space-y-8">
      {/* Preview & Progress */}
      <div className="p-8 bg-card rounded-xl shadow-xl border-2 border-primary/20 relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-primary/30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/20 via-secondary/20 to-background opacity-80" />
        <div className="relative">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {activeSection.title}
              </h3>
              <div className="flex items-center gap-2">
                <Progress 
                  value={
                    (Object.keys(form.getValues()).filter((key): key is keyof PromptFormData => 
                      key in form.getValues() && Boolean(form.getValues()[key as keyof PromptFormData])
                    ).length / 
                    Object.keys(form.getValues()).length) * 100
                  } 
                  className="w-24 h-2"
                />
                <span className="text-sm font-medium text-muted-foreground">
                  {Object.keys(form.getValues()).filter((key): key is keyof PromptFormData => 
                    key in form.getValues() && Boolean(form.getValues()[key as keyof PromptFormData])
                  ).length} / {Object.keys(form.getValues()).length}
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">{activeSection.description}</p>
          </div>

          <div className="relative bg-background/95 backdrop-blur-sm rounded-lg p-8 text-foreground shadow-xl border-2 border-primary/20 transition-all duration-300 hover:shadow-2xl hover:border-primary/30">
            <div className="absolute inset-0 bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-secondary/10 to-background rounded-lg -z-10" />
            
            <div className="mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-primary uppercase tracking-wider">Prompt Preview</h4>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-sm">Your sticker prompt will be constructed from these elements</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-primary">
                    {activeField.key}
                  </span>
                </div>
              </div>
              <p className="text-lg leading-relaxed font-medium space-x-2">
                {promptText.split(/\{([^}]+)\}/).map((segment, index) => {
                  // If index is odd, it's a field placeholder
                  if (index % 2 === 1) {
                    const fieldKey = segment.toLowerCase();
                    const colorClass = promptFieldColors[fieldKey];
                    const isCurrentActiveField = fieldKey === activeField.key;
                    const hasValue = form.getValues()[fieldKey as keyof PromptFormData];
                    const selectedCard = getSelectedCard(fieldKey as PromptFieldKey);
                    const bgColorClass = isCurrentActiveField
                      ? "bg-primary/20"
                      : hasValue && selectedCard
                        ? `${activeSection.theme.segment.selected} border border-secondary/50 font-semibold font-mono rounded-md`
                        : "bg-muted/50";
                    const fieldValue = form.getValues()[fieldKey as keyof PromptFormData];

                    return (
                      <span key={index} className="inline-flex items-center gap-2">
                        <motion.span
                          layoutId={isCurrentActiveField ? "active-segment" : undefined}
                          className={cn(
                            "px-3 py-1 rounded-md font-semibold transition-all duration-300 text-foreground",
                            bgColorClass,
                            isCurrentActiveField && "ring-2 ring-primary/50 ring-offset-2 ring-offset-background"
                          )}
                        >
                          <span className="inline-block">{fieldKey.toUpperCase()}</span>
                        </motion.span>
                        {fieldValue && (
                          <span className="font-mono px-2 py-0.5 text-sm bg-background/80 rounded border border-muted backdrop-blur-sm">
                            {fieldValue}
                          </span>
                        )}
                      </span>
                    );
                  }
                  // Regular text segment
                  return segment ? <span key={index} className="text-muted-foreground/80">{segment}</span> : null;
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
          <div className="bg-card p-8 rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md">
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
        className="w-full transition-all duration-500 text-lg py-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90 hover:scale-[1.02]"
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
    </TooltipProvider>
  );
}
