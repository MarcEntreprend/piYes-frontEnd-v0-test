// components/piyes/amount-input.tsx

"use client";

import { useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Input natif pour montants — remplace le Keypad custom sur les écrans
 * de montant (le Keypad reste exclusivement pour PIN/OTP).
 *
 * - Décimaux acceptés : virgule (convention haïtienne/française, comme la v0)
 * - Formatage milliers live (espace)
 * - Scroll au centre quand le clavier natif s'ouvre
 */
export function AmountInput({
  value,
  onChange,
  size = "lg",
  quickAmounts,
  onQuickAmount,
  error,
  hint,
  maxValue,
  onLimitExceeded, //  Nouvelle prop pour notifier le dépassement
  className,
  locked, // montant verrouillé (QR pay, rappel planifié…) — lecture seule
}: {
  value: string; // raw string avec point décimal (ex. "12500.50")
  onChange: (raw: string) => void;
  size?: "lg" | "md";
  quickAmounts?: number[];
  onQuickAmount?: (v: number) => void;
  locked?: boolean;
  error?: boolean;
  hint?: string;
  maxValue?: number;
  onLimitExceeded?: () => void; //  Nouvelle prop
  className?: string;
}) {
  const isLg = size === "lg";
  const inputRef = useRef<HTMLInputElement>(null);

  // Formate pour l'affichage : espace milliers + virgule décimale.
  const display = useMemoDisplay(value);

  // Auto-shrink : la police rétrécit quand le nombre est long (v0 AutoScaleText).
  const fontClass = useMemo(() => {
    const len = display.length;
    if (!isLg) {
      if (len <= 8) return "text-3xl";
      if (len <= 12) return "text-2xl";
      return "text-xl";
    }
    if (len <= 7) return "text-5xl";
    if (len <= 10) return "text-4xl";
    if (len <= 14) return "text-3xl";
    return "text-2xl";
  }, [display, isLg]);

  function useMemoDisplay(raw: string): string {
    if (!raw) return "";
    const [int, dec] = raw.split(".");
    const formattedInt = new Intl.NumberFormat("fr-FR").format(
      Number(int) || 0,
    );
    return dec !== undefined ? `${formattedInt},${dec}` : formattedInt;
  }

  //  Fonction de validation pour bloquer la saisie si maxValue est dépassé
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/[^\d,.]/g, "").replace(/\./g, ",");
    const parts = raw.split(",");
    if (parts.length > 2) raw = parts[0] + "," + parts.slice(1).join("");
    if (parts[1] && parts[1].length > 2)
      raw = parts[0] + "," + parts[1].slice(0, 2);

    //  Bloquer la saisie si le montant dépasse maxValue
    const numericValue = Number(raw.replace(",", "."));
    if (maxValue !== undefined && numericValue > maxValue && raw !== "") {
      //  Déclencher l'événement de dépassement
      onLimitExceeded?.();
      return; // Ne rien faire — on bloque la saisie
    }

    onChange(raw.replace(",", "."));
  };

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div
        className={cn(
          "flex w-full items-baseline justify-center gap-2",
          error && "text-destructive",
        )}
      >
        <input
          ref={inputRef}
          inputMode="decimal"
          autoComplete="off"
          value={display}
          onChange={handleChange}
          readOnly={locked}
          onFocus={() => {
            // Scroll au centre quand le clavier natif s'ouvre (mobile).
            setTimeout(
              () =>
                inputRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                }),
              300,
            );
          }}
          placeholder="0"
          aria-label="Montan"
          className={cn(
            "w-full min-w-0 bg-transparent text-center font-extrabold tracking-tight tabular-nums outline-none placeholder:text-muted-foreground/30",
            fontClass,
            error ? "text-destructive" : "text-foreground",
          )}
        />
        <span
          className={cn(
            "shrink-0 font-bold text-muted-foreground",
            isLg ? "text-2xl" : "text-lg",
          )}
        >
          HTG
        </span>
      </div>

      {quickAmounts && quickAmounts.length > 0 ? (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {quickAmounts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                //  Si le quick amount dépasse maxValue, déclencher l'événement
                if (maxValue !== undefined && q > maxValue) {
                  onLimitExceeded?.();
                  return;
                }
                onQuickAmount?.(q);
              }}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted active:scale-95",
                maxValue !== undefined &&
                  q > maxValue &&
                  "opacity-40 cursor-not-allowed",
              )}
              disabled={maxValue !== undefined && q > maxValue}
            >
              {new Intl.NumberFormat("fr-FR").format(q)}
            </button>
          ))}
        </div>
      ) : null}

      {hint ? (
        <p
          className={cn(
            "mt-2 text-center text-sm",
            error ? "text-destructive font-semibold" : "text-muted-foreground",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
