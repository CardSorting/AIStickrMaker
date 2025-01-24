import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CardSelector } from "./cards/CardSelector";
import { PromptFormData } from "@/types/prompt";
import { UseFormReturn } from "react-hook-form";
import { useCardSelector } from "@/hooks/useCardSelector";
import { motion, AnimatePresence } from "framer-motion";
import { promptBuilderStyles as styles } from "./styles/prompt-builder";
import { PromptPreview } from "./preview/PromptPreview";
import { usePromptProgress } from "@/hooks/usePromptProgress";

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

  const progress = usePromptProgress({ form });

  return (
    <TooltipProvider>
      <div className={styles.container}>
        {/* Preview Section */}
        <PromptPreview
          progress={progress}
          activeSection={activeSection}
          activeFieldKey={activeField.key}
          promptText={promptText}
        />

        {/* Card Selection Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeField.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className={styles.cardSection.container}
          >
            <div className={styles.cardSection.header.container}>
              <h3 className={styles.cardSection.header.title}>{activeField.label}</h3>
              <p className={styles.cardSection.header.description}>{activeField.description}</p>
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
          className={styles.generateButton.base}
          disabled={isGenerating || !isComplete}
          onClick={onSubmit}
        >
          {isGenerating ? (
            <><Loader2 className={styles.generateButton.loadingIcon} /> Generating Sticker</>
          ) : !isComplete ? (
            "Complete all fields to generate"
          ) : (
            <><Sparkles className={styles.generateButton.icon} /> Generate Your Sticker!</>
          )}
        </Button>
      </div>
    </TooltipProvider>
  );
}
