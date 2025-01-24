export interface CardStyles {
  base: string;
  interactive: string;
  disabled: string;
  selected: string;
  unselected: string;
  imageContainer: string;
  selectedImage: string;
  image: string;
  checkIcon: string;
  description: string;
}

export const cardStyles: CardStyles = {
  base: [
    "w-full rounded-lg p-4 text-left transition-all duration-300",
    "border-2 cursor-pointer select-none outline-none",
    "block overflow-hidden",
  ].join(" "),
  
  interactive: [
    "hover:shadow-xl hover:scale-[1.02]",
    "active:scale-100",
    "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
  ].join(" "),
  
  disabled: "opacity-50 cursor-not-allowed hover:scale-100",
  
  selected: [
    "border-primary shadow-lg shadow-primary/20",
    "bg-gradient-to-br from-primary/10 to-secondary/10",
  ].join(" "),
  
  unselected: [
    "border-muted/50 bg-card hover:border-primary/50",
    "hover:bg-gradient-to-br hover:from-primary/5 hover:to-secondary/5",
  ].join(" "),
  
  imageContainer: [
    "aspect-square overflow-hidden rounded-md bg-muted relative",
    "transition-transform duration-300 group-hover:scale-[1.02] select-none",
  ].join(" "),
  
  selectedImage: "ring-2 ring-primary ring-offset-2",
  
  image: [
    "w-full h-full object-cover",
    "transition-transform duration-300 group-hover:scale-105",
    "pointer-events-none select-none",
  ].join(" "),
  
  checkIcon: [
    "w-5 h-5 ml-2 text-primary",
    "animate-in fade-in zoom-in",
    "drop-shadow-glow",
  ].join(" "),
  
  description: "mt-1 text-sm text-muted-foreground line-clamp-2"
};
