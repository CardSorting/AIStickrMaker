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
  noAnimation?: boolean;
}

export const Card = ({
  card,
  isSelected,
  onClick,
  disabled = false,
  theme,
  noAnimation = false
}: CardProps) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        // Prevent event bubbling
        e.preventDefault();
        e.stopPropagation();

        // Prevent click if disabled
        if (disabled) return;

        console.log('Card clicked:', card.id, card.value);

        // Use requestAnimationFrame to ensure click is handled after any animations
        requestAnimationFrame(() => {
          console.log('Calling onClick handler');
          onClick();
          console.log('onClick handler called');
        });
      }}
      disabled={disabled}
      className={cn(
        // Base styles without any transitions or animations
        "w-full rounded-lg p-4 text-left border-2 cursor-pointer select-none outline-none block overflow-hidden",
        // Disable all interactive styles for background cards
        disabled && "opacity-50 cursor-not-allowed",
        isSelected
          ? cn(
              "border-primary shadow-lg shadow-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10",
              theme.colors.text.base,
              theme.segment.selected
            )
          : cn(
              "border-muted/50 bg-card",
              theme.colors.text.base
            )
      )}
    >
      <div className="relative z-10 space-y-3">
        {card.image && (
          <div className={cn(
            "aspect-square overflow-hidden rounded-md bg-muted relative select-none",
            !noAnimation && "transition-transform duration-300 group-hover:scale-[1.02]",
            isSelected && "ring-2 ring-primary ring-offset-2"
          )}>
            <img
              src={card.image}
              alt={card.label}
              draggable={false}
              className={cn(
                "w-full h-full object-cover pointer-events-none select-none",
                !noAnimation && "transition-transform duration-300 group-hover:scale-105"
              )}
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
                className={cn(
                  "w-5 h-5 ml-2 text-primary",
                  !noAnimation && "animate-in fade-in zoom-in drop-shadow-glow"
                )}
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
