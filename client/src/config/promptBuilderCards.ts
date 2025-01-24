import { PromptCard, PromptSection, SectionTheme } from "@/types/promptBuilder";
import { PromptBuilderConfig, PromptOption } from "@/types/prompt";
import { promptBuilderConfig } from "./promptBuilder";
import { Baby, Cat, Ghost, Smile, Sparkles, Palette, Image, PaintBucket } from "lucide-react";

const sectionThemes: Record<string, SectionTheme> = {
  "Character Creation": {
    gradient: "bg-gradient-to-br from-pink-500/20 to-purple-500/20",
    segment: {
      selected: "bg-gradient-to-r from-pink-500/20 to-purple-500/20",
      hover: "hover:bg-gradient-to-r hover:from-pink-500/10 hover:to-purple-500/10"
    },
    colors: {
      text: {
        base: "text-pink-700 dark:text-pink-300",
        dark: "text-pink-800 dark:text-pink-200"
      },
      gradient: {
        from: "from-pink-500",
        to: "to-purple-500",
        foreground: "text-pink-50"
      },
      border: "border-pink-500/20"
    }
  },
  "Visual Elements": {
    gradient: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20",
    segment: {
      selected: "bg-gradient-to-r from-blue-500/20 to-cyan-500/20",
      hover: "hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-cyan-500/10"
    },
    colors: {
      text: {
        base: "text-blue-700 dark:text-blue-300",
        dark: "text-blue-800 dark:text-blue-200"
      },
      gradient: {
        from: "from-blue-500",
        to: "to-cyan-500",
        foreground: "text-blue-50"
      },
      border: "border-blue-500/20"
    }
  },
  "Art Style & Colors": {
    gradient: "bg-gradient-to-br from-orange-500/20 to-yellow-500/20",
    segment: {
      selected: "bg-gradient-to-r from-orange-500/20 to-yellow-500/20",
      hover: "hover:bg-gradient-to-r hover:from-orange-500/10 hover:to-yellow-500/10"
    },
    colors: {
      text: {
        base: "text-orange-700 dark:text-orange-300",
        dark: "text-orange-800 dark:text-orange-200"
      },
      gradient: {
        from: "from-orange-500",
        to: "to-yellow-500",
        foreground: "text-orange-50"
      },
      border: "border-orange-500/20"
    }
  }
};

// Map icons to specific categories
const categoryIcons: Record<string, Record<string, typeof Baby>> = {
  character: {
    Humans: Baby,
    Animals: Cat,
    Fantasy: Ghost
  },
  expression: {
    Emotions: Smile,
    Actions: Sparkles
  },
  style: {
    Traditional: Palette,
    Digital: Image
  },
  colorScheme: {
    General: PaintBucket
  }
};

function createCards(options: PromptOption[], fieldKey: keyof PromptBuilderConfig): PromptCard[] {
  // Group options by their prefix to create categories
  const categorizedOptions = options.reduce<Record<string, PromptOption[]>>((acc, option) => {
    const category = option.label.split(' ')[0]; // Simple categorization by first word
    acc[category] = acc[category] || [];
    acc[category].push(option);
    return acc;
  }, {});

  return Object.entries(categorizedOptions).flatMap(([category, items]) => {
    const icon = categoryIcons[fieldKey]?.[category];
    
    return items.map((item): PromptCard => ({
      id: `${fieldKey}-${item.value}`,
      value: item.value,
      label: item.label,
      category,
      icon: icon ? icon.name : undefined,
      description: undefined // Add descriptions as needed
    }));
  });
}

export const promptSections: PromptSection[] = [
  {
    title: "Character Creation",
    description: "Start by defining your sticker's main character and their appearance",
    theme: sectionThemes["Character Creation"],
    fields: [
      {
        key: "character",
        label: "Character or Creature",
        description: "Choose the main character for your sticker",
        cards: createCards(promptBuilderConfig.character, "character")
      },
      {
        key: "expression",
        label: "Facial Expression",
        description: "Select how your character is feeling",
        cards: createCards(promptBuilderConfig.expression, "expression")
      },
      {
        key: "accessory",
        label: "Signature Accessory",
        description: "Add a unique item that matches their personality",
        cards: createCards(promptBuilderConfig.accessory, "accessory")
      }
    ]
  },
  {
    title: "Visual Elements",
    description: "Add visual details and set the emotional tone",
    theme: sectionThemes["Visual Elements"],
    fields: [
      {
        key: "details",
        label: "Visual Details",
        description: "Pick decorative elements to enhance the design",
        cards: createCards(promptBuilderConfig.details, "details")
      },
      {
        key: "mood",
        label: "Mood or Reaction",
        description: "Set the overall emotional atmosphere",
        cards: createCards(promptBuilderConfig.mood, "mood")
      }
    ]
  },
  {
    title: "Art Style & Colors",
    description: "Choose the artistic style and color scheme",
    theme: sectionThemes["Art Style & Colors"],
    fields: [
      {
        key: "style",
        label: "Art Style",
        description: "Choose how your sticker should be drawn",
        cards: createCards(promptBuilderConfig.style, "style")
      },
      {
        key: "colorScheme",
        label: "Color Scheme",
        description: "Pick a color palette that fits the mood",
        cards: createCards(promptBuilderConfig.colorScheme, "colorScheme")
      },
      {
        key: "background",
        label: "Background",
        description: "Select what appears behind your character",
        cards: createCards(promptBuilderConfig.background, "background")
      }
    ]
  }
];
