"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/cn";

export function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading,
  children,
  disabled,
  ...props
}) {
  const variants = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    ghost:
      "border border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground",
    destructive:
      "border border-destructive/25 bg-destructive-muted text-destructive hover:bg-destructive/10",
    outline: "btn-secondary",
  };

  const sizes = {
    sm: "h-8 px-3.5 text-xs gap-1.5 rounded-lg",
    md: "h-10 px-4 text-sm gap-2 rounded-lg",
    lg: "h-11 px-5 text-sm gap-2 rounded-lg",
    icon: "h-9 w-9 rounded-lg",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      transition={{ duration: 0.1 }}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </motion.button>
  );
}
