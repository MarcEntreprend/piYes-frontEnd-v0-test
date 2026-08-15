//components\piyes\screen-header.tsx

"use client";

import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNav } from "./navigation";

export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
  className,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
  className?: string;
}) {
  const { back } = useNav();
  return (
    <header className={cn("flex items-center gap-3 px-5 py-3", className)}>
      <button
        type="button"
        onClick={onBack ?? back}
        aria-label="Retounen"
        className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all duration-200 hover:bg-muted active:scale-90"
      >
        <ChevronLeft className="size-6" strokeWidth={2.4} />
      </button>
      <div className="min-w-0 flex-1">
        {title ? (
          <h1 className="truncate text-lg font-bold leading-tight">{title}</h1>
        ) : null}
        {subtitle ? (
          <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </header>
  );
}
