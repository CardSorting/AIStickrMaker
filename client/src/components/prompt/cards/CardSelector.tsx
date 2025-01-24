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
  return (
    <AnimatedCardGrid>
      {cards.map((card) => (
        <AnimatedCard
          key={card.id}
          card={card}
          isSelected={selectedCard?.id === card.id}
          onSelect={() => onSelect(card)}
          disabled={disabled}
          theme={theme}
          variant={animate ? "item" : undefined}
        />
      ))}
    </AnimatedCardGrid>
  );
};
