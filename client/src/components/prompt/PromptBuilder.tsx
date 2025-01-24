import { ProgressCircle } from "../ui/progress-circle";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { CardSelector } from "./cards/CardSelector";
import { PromptFormData } from "@/types/prompt";
import { UseFormReturn } from "react-hook-form";
import { useCardSelector } from "@/hooks/useCardSelector";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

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
    completionProgress,
    promptText
  } = useCardSelector({ form });

  return (
    <div className="space-y-8">
      {/* Preview & Progress */}
      <div className="p-6 bg-card rounded-lg shadow-sm border relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-50" />
        <div className="relative">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1">
              <ProgressCircle 
                value={completionProgress}
                size="lg"
                className={cn(
                  "transition-all duration-500",
                  isComplete && "animate-pulse"
                )}
              >
                <div className="text-center">
                  <div className="text-2xl font-semibold">
                    {Math.round(completionProgress)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Complete</div>
                </div>
              </ProgressCircle>
            </div>
            <div className="flex-[2]">
              <h3 className="font-semibold mb-1">{activeSection.title}</h3>
              <p className="text-sm text-muted-foreground">{activeSection.description}</p>
            </div>
          </div>

          <div className="relative bg-muted/50 rounded-lg p-4 text-muted-foreground">
            <p className="text-sm leading-relaxed">
              {promptText}
            </p>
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
          <div>
            <h3 className="text-lg font-semibold mb-1">{activeField.label}</h3>
            <p className="text-sm text-muted-foreground">{activeField.description}</p>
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
        className={cn(
          "w-full transition-all duration-500",
          isComplete && "animate-pulse"
        )}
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
