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
    "w-full rounded-lg p-4 text-left",
    "border-2 cursor-pointer select-none outline-none",
    "block overflow-hidden",
  ].join(" "),
  
  interactive: [
    "hover:shadow-xl",
    "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
  ].join(" "),
  
  disabled: "opacity-50 cursor-not-allowed",
  
  selected: [
    "border-primary shadow-lg shadow-primary/20",
    "bg-gradient-to-br from-primary/10 to-secondary/10",
  ].join(" "),
  
  unselected: [
    "border-muted/50 bg-card",
  ].join(" "),
  
  imageContainer: [
    "aspect-square overflow-hidden rounded-md bg-muted relative select-none",
  ].join(" "),
  
  selectedImage: "ring-2 ring-primary ring-offset-2",
  
  image: [
    "w-full h-full object-cover pointer-events-none select-none",
  ].join(" "),
  
  checkIcon: [
    "w-5 h-5 ml-2 text-primary",
  ].join(" "),
  
  description: "mt-1 text-sm text-muted-foreground line-clamp-2"
};
