"use client";

import { cn } from "@/lib/utils";

interface ToggleProps {
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  on,
  onToggle,
  disabled = false,
  className,
}: ToggleProps) {
  const TRACK_WIDTH = 48;
  const TRACK_HEIGHT = 28;
  const THUMB_SIZE = 20;
  const PADDING = 3;

  const translateX = on ? TRACK_WIDTH - THUMB_SIZE - PADDING * 2 : 0;

  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "relative shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        on ? "bg-primary" : "bg-muted-foreground/25", // ✅ plus opaque qu'avant (25% au lieu de 30% mais avec une couleur plus visible)
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
      style={{
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        // Ajout d'une bordure fine en désactivé pour mieux délimiter (facultatif)
        border: on ? "none" : "1px solid var(--border)",
      }}
    >
      <span
        className="absolute rounded-full bg-white shadow-lg transition-transform duration-200 ease-in-out"
        style={{
          top: "50%",
          left: PADDING,
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          transform: `translateY(-50%) translateX(${translateX}px)`,
        }}
      />
    </button>
  );
}
