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
            className="group relative"
          >
            <button
              type="button"
              onClick={() => onSelect(card)}
              disabled={disabled}
              className={cn(
                "w-full rounded-lg p-4 text-left transition-all duration-300",
                "border-2 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2",
                "relative overflow-hidden group-hover:scale-[1.02]",
                disabled && "opacity-50 cursor-not-allowed hover:scale-100",
                isSelected
                  ? cn(
                      "border-current",
                      theme.colors.text.base,
                      theme.segment.selected
                    )
                  : cn(
                      "border-muted bg-card hover:border-current",
                      theme.colors.text.base,
                      theme.segment.hover
                    )
              )}
            >
              <div className="space-y-3">
                {card.icon && (
                  <div className={cn(
                    "w-10 h-10 rounded-md flex items-center justify-center text-2xl",
                    theme.gradient
                  )}>
                    {card.icon}
                  </div>
                )}
                {card.image && (
                  <div className="aspect-square overflow-hidden rounded-md bg-muted">
                    <img
                      src={card.image}
                      alt={card.label}
                      className="w-full h-full object-cover"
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
                          "w-5 h-5 ml-2 animate-in fade-in zoom-in",
                          theme.colors.text.dark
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
              {card.category && (
                <div className={cn(
                  "absolute top-2 right-2 px-2 py-1 text-xs rounded-full",
                  "bg-background/50 backdrop-blur-sm border",
                  theme.colors.border
                )}>
                  {card.category}
                </div>
              )}
            </button>
          </motion.div>
        );
      })}
    </motion.div>
  );
};
