// components\piyes\keypad.tsx

"use client";

import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

// Big, generous numeric keypad — easy to tap for every age group.
export function Keypad({
  onKey,
  onDelete,
  showDecimal = false,
  className,
}: {
  onKey: (digit: string) => void;
  onDelete: () => void;
  showDecimal?: boolean;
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

  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {keys.map((k, i) => {
        if (k === "") return <span key={i} />;
        if (k === "del") {
          return (
            <button
              key={i}
              type="button"
              onClick={onDelete}
              aria-label="Efase"
              className="flex h-16 items-center justify-center rounded-2xl text-foreground transition-all duration-150 hover:bg-secondary active:scale-90 active:bg-muted"
            >
              <Delete className="size-7" strokeWidth={2} />
            </button>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={() => onKey(k)}
            className="flex h-16 items-center justify-center rounded-2xl text-3xl font-semibold text-foreground tabular-nums transition-all duration-150 hover:bg-secondary active:scale-90 active:bg-muted"
          >
            {k}
          </button>
        );
      })}
    </div>
  );
}
