import { cn } from "@/lib/utils";

export const promptBuilderSelectStyles = {
  container: "space-y-1.5",
  label: {
    base: "text-sm font-medium text-muted-foreground",
    description: "ml-1 font-normal text-xs text-muted-foreground/80"
  },
  trigger: {
    base: cn(
      "w-full transition-all duration-200 min-h-[2.75rem]",
      "bg-background rounded-md p-3 relative border",
      "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      "cursor-pointer hover:bg-accent hover:text-accent-foreground"
    ),
    active: "ring-2 ring-primary ring-offset-1 shadow-lg"
  },
  placeholder: "text-muted-foreground/70 flex items-center gap-2",
  chevron: "h-4 w-4",
  activeIndicator: "absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-primary shadow-md",
  content: "p-2",
  item: {
    base: "rounded-md transition-colors hover:bg-muted focus:bg-muted flex items-center justify-between",
    icon: "w-4 h-4 ml-2 text-primary animate-in fade-in zoom-in"
  }
};

export const selectAnimations = {
  container: { layout: true },
  content: { layout: true },
  activeIndicator: { layoutId: "active-indicator" }
};
