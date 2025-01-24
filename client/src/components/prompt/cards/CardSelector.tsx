import { cn } from "@/lib/utils";
import { CardSelectorProps, PromptCard } from "@/types/promptBuilder";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export const CardSelector = ({
  cards,
  selectedCard,
  onSelect,
  disabled = false,
  theme,
  animate = true
}: CardSelectorProps) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
      variants={container}
      initial={animate ? "hidden" : undefined}
      animate="show"
    >
      {cards.map((card) => {
        const isSelected = selectedCard?.id === card.id;
        
        return (
          <motion.div
            key={card.id}
            variants={item}
            className="group relative isolate"
          >
            <button
              type="button"
              onClick={() => onSelect(card)}
              disabled={disabled}
              className={cn(
                "w-full rounded-lg p-4 text-left transition-all duration-300 z-10",
                "border-2 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2",
                "relative overflow-hidden group-hover:scale-[1.02] cursor-pointer",
                disabled && "opacity-50 cursor-not-allowed hover:scale-100",
                isSelected
                  ? cn(
                      "border-primary shadow-lg shadow-primary/20",
                      "bg-gradient-to-br from-primary/10 to-secondary/10",
                      theme.colors.text.base,
                      theme.segment.selected
                    )
                  : cn(
                      "border-muted/50 bg-card hover:border-primary/50",
                      "hover:bg-gradient-to-br hover:from-primary/5 hover:to-secondary/5",
                      theme.colors.text.base,
                      theme.segment.hover
                    )
              )}
            >
              <div className="space-y-3">
                {card.image && (
                <div className={cn(
                  "aspect-square overflow-hidden rounded-md bg-muted relative",
                  "transition-transform duration-300 group-hover:scale-[1.02] z-0",
                  isSelected && "ring-2 ring-primary ring-offset-2"
                )}>
                  <img
                    src={card.image}
                    alt={card.label}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                  />
                </div>
              )}
                <div>
                  <div className="flex items-center justify-between">
                    <p className={cn(
                      "font-medium",
                      isSelected && theme.colors.text.dark
                    )}>
                      {card.label}
                    </p>
                    {isSelected && (
                      <CheckCircle2 
                      className={cn(
                        "w-5 h-5 ml-2 text-primary animate-in fade-in zoom-in",
                        "drop-shadow-glow"
                      )} 
                    />
                    )}
                  </div>
                  {card.description && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {card.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          </motion.div>
        );
      })}
    </motion.div>
  );
};
