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
    promptText
  } = useCardSelector({ form });

  return (
    <div className="space-y-8">
      {/* Preview & Progress */}
      <div className="p-8 bg-card rounded-xl shadow-md border relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 opacity-60" />
        <div className="relative">
          <div className="mb-6">
            <h3 className="text-xl font-semibold tracking-tight mb-2">{activeSection.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{activeSection.description}</p>
          </div>

          <div className="relative bg-background/90 backdrop-blur-sm rounded-lg p-8 text-foreground shadow-md border border-primary/10">
            <div className="absolute -inset-[1px] bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-lg -z-10" />
            <h4 className="text-sm font-medium text-primary/60 mb-4 uppercase tracking-wider">Prompt Preview</h4>
            <p className="text-lg leading-relaxed font-medium">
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
