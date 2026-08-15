// components\piyes\primary-button.tsx

"use client";

import { cn } from "@/lib/utils";

export function PrimaryButton({
  children,
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "onPrimary";
}) {
  const variants = {
    primary:
      "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:brightness-105 disabled:opacity-40 disabled:shadow-none",
    secondary: "bg-secondary text-secondary-foreground hover:bg-muted",
    ghost: "bg-transparent text-primary hover:bg-primary/8",
    onPrimary:
      "bg-primary-foreground text-primary hover:brightness-95 disabled:opacity-40",
  };
  return (
    <button
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
