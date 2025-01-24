import { CardSelectorProps } from "@/types/promptBuilder";
import { AnimatedCard, AnimatedCardGrid } from "./AnimatedCard";

export const CardSelector = ({
  cards,
  selectedCard,
  onSelect,
  disabled = false,
  theme,
  animate = true
}: CardSelectorProps) => {
  // Disable animations for background section
  const isBackgroundSection = cards.some(card => card.id.startsWith('background-'));

  return (
    <AnimatedCardGrid noAnimation={isBackgroundSection}>
      {cards.map((card) => {
        const shouldAnimate = animate && !isBackgroundSection;
        
        return (
          <AnimatedCard
            key={card.id}
            card={card}
            isSelected={selectedCard?.id === card.id}
            onSelect={() => onSelect(card)}
            disabled={disabled}
            theme={theme}
            variant={shouldAnimate ? "item" : undefined}
            noAnimation={isBackgroundSection}
          />
        );
      })}
    </AnimatedCardGrid>
  );
};
