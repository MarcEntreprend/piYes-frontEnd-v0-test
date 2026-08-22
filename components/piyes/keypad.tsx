"use client";

import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

// Big, generous numeric keypad — easy to tap for every age group.
// size="sm" : variante compacte pour les écrans denses
// (interbank, international, scheduler…) — même style, moins de hauteur.
export function Keypad({
  onKey,
  onDelete,
  showDecimal = false,
  size = "md",
  className,
}: {
  onKey: (digit: string) => void;
  onDelete: () => void;
  showDecimal?: boolean;
  size?: "md" | "sm";
  className?: string;
}) {
  const keys = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    showDecimal ? "." : "",
    "0",
    "del",
  ];
  const isSm = size === "sm";

  return (
    <div
      className={cn("grid grid-cols-3 gap-1.5", !isSm && "gap-2", className)}
    >
      {keys.map((k, i) => {
        if (k === "") return <span key={i} />;
        if (k === "del") {
          return (
            <button
              key={i}
              type="button"
              onClick={onDelete}
              aria-label="Efase"
              className={cn(
                "flex items-center justify-center rounded-2xl text-foreground transition-all duration-150 hover:bg-secondary active:scale-90 active:bg-muted",
                isSm ? "h-11" : "h-16",
              )}
            >
              <Delete className={isSm ? "size-5" : "size-7"} strokeWidth={2} />
            </button>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={() => onKey(k)}
            className={cn(
              "flex items-center justify-center rounded-2xl font-semibold text-foreground tabular-nums transition-all duration-150 hover:bg-secondary active:scale-90 active:bg-muted",
              isSm ? "h-11 text-lg" : "h-16 text-3xl",
            )}
          >
            {k}
          </button>
        );
      })}
    </div>
  );
}
