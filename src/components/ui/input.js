import { cn } from "@/lib/cn";

export function Input({ className, error, ...props }) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-border/70 bg-card px-3 text-base text-foreground transition-all placeholder:text-muted-foreground hover:border-accent/35 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-subtle sm:px-3.5 sm:text-sm",
        error && "border-destructive focus-visible:ring-destructive-muted",
        className,
      )}
      {...props}
    />
  );
}
