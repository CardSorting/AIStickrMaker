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
  // Get section and field index from card id to determine if it's the final card
  const cardSection = selectedCard?.id?.split('-')[0];
  const isLastField = cardSection === 'background';

  return (
    <AnimatedCardGrid>
      {cards.map((card) => {
        // Disable animations for the final card selection
        const shouldAnimate = animate && (!isLastField || card.id !== selectedCard?.id);
        
        return (
          <AnimatedCard
            key={card.id}
            card={card}
            isSelected={selectedCard?.id === card.id}
            onSelect={() => onSelect(card)}
            disabled={disabled}
            theme={theme}
            variant={shouldAnimate ? "item" : undefined}
            noAnimation={isLastField}
          />
        );
      })}
    </AnimatedCardGrid>
  );
};
