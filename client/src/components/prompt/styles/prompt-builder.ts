export const promptBuilderStyles = {
  container: "space-y-8",
  preview: {
    wrapper: "p-8 bg-card rounded-xl shadow-xl border-2 border-primary/20 relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-primary/30",
    gradient: {
      background: "absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/20 via-secondary/20 to-background opacity-80",
      conic: "absolute inset-0 bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-secondary/10 to-background rounded-lg -z-10"
    },
    content: "relative",
    header: {
      container: "mb-8",
      titleWrapper: "flex items-center justify-between mb-4",
      title: "text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent",
      progressWrapper: "flex items-center gap-2",
      progress: "w-24 h-2",
      count: "text-sm font-medium text-muted-foreground"
    },
    description: "text-sm text-muted-foreground leading-relaxed max-w-2xl"
  },
  promptPreview: {
    container: "relative bg-background/95 backdrop-blur-sm rounded-lg p-8 text-foreground shadow-xl border-2 border-primary/20 transition-all duration-300 hover:shadow-2xl hover:border-primary/30",
    header: {
      container: "flex items-center justify-between mb-4",
      titleWrapper: "flex items-center gap-2",
      title: "text-sm font-semibold text-primary uppercase tracking-wider",
      infoIcon: "h-4 w-4 text-muted-foreground",
      fieldKey: "text-sm font-medium text-primary"
    },
    content: "text-lg leading-relaxed font-medium space-x-2",
    segment: {
      wrapper: "inline-flex items-center gap-2",
      text: "text-muted-foreground/80",
      value: "font-mono px-2 py-0.5 text-sm bg-background/80 rounded border border-muted backdrop-blur-sm"
    }
  },
  cardSection: {
    container: "space-y-6",
    header: {
      container: "bg-card p-8 rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md",
      title: "text-xl font-semibold mb-3 tracking-tight",
      description: "text-sm text-muted-foreground leading-relaxed max-w-2xl"
    }
  },
  generateButton: {
    base: "w-full transition-all duration-500 text-lg py-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90 hover:scale-[1.02]",
    icon: "mr-2 h-5 w-5",
    loadingIcon: "mr-2 h-5 w-5 animate-spin"
  }
};
