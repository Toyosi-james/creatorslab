import { cn } from "@/lib/cn";

export function Textarea({ className, error, ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-[100px] w-full resize-y rounded-xl border border-border/80 bg-card px-3 py-2.5 text-base leading-relaxed text-foreground transition-all placeholder:text-muted-foreground hover:border-accent/25 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-subtle sm:min-h-[120px] sm:px-3.5 sm:py-3 sm:text-sm",
        error && "border-destructive focus-visible:ring-destructive-muted",
        className,
      )}
      {...props}
    />
  );
}
