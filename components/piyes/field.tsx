// components\piyes\field.tsx

"use client";

import { cn } from "@/lib/utils";

export function Field({
  label,
  icon: Icon,
  hint,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">
        {label}
      </span>
      <span className="group flex items-center gap-3 rounded-2xl border border-input bg-card px-4 transition-all duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
        {Icon ? (
          <Icon
            className="size-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary"
            strokeWidth={2}
          />
        ) : null}
        <input
          className={cn(
            "h-14 w-full bg-transparent text-base font-medium text-foreground outline-none placeholder:text-muted-foreground/70",
            className,
          )}
          {...props}
        />
      </span>
      {hint ? (
        <span className="mt-1.5 block text-xs text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </label>
  );
}
