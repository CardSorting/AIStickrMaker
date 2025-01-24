import { motion } from "framer-motion";
import { Card } from "@/components/prompt/cards/Card";
import { PromptCard, SectionTheme } from "@/types/promptBuilder";

interface AnimatedCardProps {
  card: PromptCard;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  theme: SectionTheme;
  variant?: "item" | "container";
  noAnimation?: boolean;
}

const variants = {
  item: {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  },
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }
};

export const AnimatedCard = ({
  card,
  isSelected,
  onSelect,
  disabled,
  theme,
  variant = "item",
  noAnimation = false
}: AnimatedCardProps) => {
  // If noAnimation is true, render without motion.div wrapper
  if (noAnimation) {
    return (
      <Card
        card={card}
        isSelected={isSelected}
        onClick={onSelect}
        disabled={disabled}
        theme={theme}
      />
    );
  }

  return (
    <motion.div
      variants={variants[variant]}
      initial={variant === "item" ? "hidden" : undefined}
      animate="show"
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Card
        card={card}
        isSelected={isSelected}
        onClick={onSelect}
        disabled={disabled}
        theme={theme}
      />
    </motion.div>
  );
};

export const AnimatedCardGrid = ({ 
  children,
  noAnimation = false 
}: { 
  children: React.ReactNode;
  noAnimation?: boolean;
}) => {
  if (noAnimation) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
      variants={variants.container}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
};
