import { cn } from "@/lib/utils";
import { PromptCard } from "@/types/promptBuilder";
import { SectionTheme } from "@/types/promptBuilder";
import { CheckCircle2 } from "lucide-react";
import { cardStyles } from "@/components/prompt/cards/styles";

interface CardProps {
  card: PromptCard;
  isSelected: boolean;
  onClick: () => void;
  disabled?: boolean;
  theme: SectionTheme;
}

export const Card = ({
  card,
  isSelected,
  onClick,
  disabled = false,
  theme,
}: CardProps) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) {
          onClick();
        }
      }}
      disabled={disabled}
      className={cn(
        cardStyles.base,
        !disabled && cardStyles.interactive,
        disabled && cardStyles.disabled,
        isSelected
          ? cn(
              cardStyles.selected,
              theme.colors.text.base,
              theme.segment.selected
            )
          : cn(
              cardStyles.unselected,
              theme.colors.text.base,
              theme.segment.hover
            )
      )}
    >
      <div className="relative z-10 space-y-3">
        {card.image && (
          <div className={cn(
            cardStyles.imageContainer,
            isSelected && cardStyles.selectedImage
          )}>
            <img
              src={card.image}
              alt={card.label}
              draggable={false}
              className={cardStyles.image}
              loading="lazy"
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
                className={cardStyles.checkIcon}
                aria-hidden="true"
              />
            )}
          </div>
          {card.description && (
            <p className={cardStyles.description}>
              {card.description}
            </p>
          )}
        </div>
      </div>
    </button>
  );
};
