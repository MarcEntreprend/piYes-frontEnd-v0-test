// components\piyes\screens\receive.tsx

"use client";

import { useState } from "react";
import { Copy, Check, Share2, QrCode } from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Avatar } from "../avatar";
import { currentUser } from "@/lib/data/user";
import { copyText } from "@/lib/clipboard";
import { useToast } from "../toast";
import { cn } from "@/lib/utils";

export function ReceiveScreen() {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const ok = await copyText(
      `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`,
    );
    setCopied(ok);
    showToast(
      ok ? "Tag ou kopye!" : "Kopi pa reyisi.",
      ok ? "success" : "error",
    );
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Resevwa lajan" />

      <div className="flex flex-1 flex-col items-center px-6">
        <div className="mt-2 flex flex-col items-center">
          <Avatar
            initials={currentUser.initials}
            color={currentUser.avatarColor}
            src={currentUser.avatarUrl}
            size="lg"
          />
          <p className="mt-3 text-lg font-extrabold">{currentUser.fullName}</p>
          <p className="text-sm font-semibold text-primary">
            {currentUser.tag}
          </p>
        </div>

        {/* QR card */}
        <div className="mt-6 w-full max-w-70 rounded-3xl bg-card p-6 shadow-xl shadow-foreground/5 ring-1 ring-border">
          <div className="relative aspect-square w-full">
            <QrPlaceholder />
            <div className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <QrCode className="size-7" strokeWidth={2.2} />
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Montre kòd sa a pou w resevwa lajan
          </p>
        </div>

        {/* Tag pill */}
        <button
          onClick={copy}
          className="mt-6 flex w-full max-w-70 items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3.5 transition active:scale-[0.98]"
        >
          <div className="text-left">
            <p className="text-xs font-medium text-muted-foreground">
              {" "}
              Jan ou {currentUser.tag}
            </p>
            <p className="text-sm font-bold">{currentUser.tag}</p>
          </div>
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
              copied
                ? "bg-success/15 text-success"
                : "bg-primary/10 text-primary",
            )}
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? "Kopye" : "Kopye"}
          </span>
        </button>
      </div>

      <div className="px-6 pb-8">
        <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98]">
          <Share2 className="size-5" />
          Pataje
        </button>
      </div>
    </div>
  );
}

function QrPlaceholder() {
  // Deterministic decorative QR-like grid (not a real code).
  const cells = 21;
  const pattern = Array.from({ length: cells * cells }, (_, i) => {
    const x = i % cells;
    const y = Math.floor(i / cells);
    const finder =
      (x < 7 && y < 7) ||
      (x >= cells - 7 && y < 7) ||
      (x < 7 && y >= cells - 7);
    if (finder) {
      const lx = x % (cells - 7 || 1);
      return x === 0 ||
        x === 6 ||
        y === 0 ||
        y === 6 ||
        (x >= 2 && x <= 4 && y >= 2 && y <= 4) ||
        lx === 0
        ? 1
        : 0;
    }
    return (x * 13 + y * 7 + x * y) % 3 === 0 ? 1 : 0;
  });
  return (
    <div
      className="grid h-full w-full gap-0.5"
      style={{ gridTemplateColumns: `repeat(${cells}, 1fr)` }}
      aria-hidden="true"
    >
      {pattern.map((on, i) => (
        <span
          key={i}
          className={cn(
            "rounded-[1px]",
            on ? "bg-foreground" : "bg-transparent",
          )}
        />
      ))}
    </div>
  );
}
