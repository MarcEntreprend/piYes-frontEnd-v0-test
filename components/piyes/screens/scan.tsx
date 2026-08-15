// components\piyes\screens\scan.tsx

"use client";

import { useEffect, useState } from "react";
import { X, Image as ImageIcon, Zap } from "lucide-react";
import { useNav } from "../navigation";
import { contacts } from "@/lib/data/contacts";

export function ScanScreen() {
  const { back, push } = useNav();
  const [found, setFound] = useState(false);

  // Simulate detecting a QR code after a moment.
  useEffect(() => {
    const t = setTimeout(() => setFound(true), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!found) return;
    const t = setTimeout(
      () => push("send-amount", { contact: contacts[0] }),
      900,
    );
    return () => clearTimeout(t);
  }, [found, push]);

  return (
    <div className="relative flex h-full flex-col bg-[#0b1220] text-white">
      {/* Faux camera texture */}
      <div className="absolute inset-0 bg-linear-to-b from-[#141d2e] via-[#0b1220] to-[#060a12]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-size-[22px_22px]" />

      {/* Top bar */}
      <div className="relative flex items-center justify-between px-5 pt-12">
        <button
          onClick={back}
          aria-label="Fèmen"
          className="flex size-10 items-center justify-center rounded-full bg-white/10 backdrop-blur transition active:scale-90"
        >
          <X className="size-5" />
        </button>
        <p className="text-sm font-semibold">Eskane pou peye</p>
        <button
          aria-label="Flach"
          className="flex size-10 items-center justify-center rounded-full bg-white/10 backdrop-blur transition active:scale-90"
        >
          <Zap className="size-5" />
        </button>
      </div>

      {/* Scan frame */}
      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div className="relative size-64">
          {/* corner brackets */}
          {[
            "left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl",
            "right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl",
            "left-0 bottom-0 border-l-4 border-b-4 rounded-bl-3xl",
            "right-0 bottom-0 border-r-4 border-b-4 rounded-br-3xl",
          ].map((c, i) => (
            <span
              key={i}
              className={`absolute size-12 border-primary transition-colors duration-300 ${c} ${found ? "border-success!" : ""}`}
            />
          ))}
          {/* scan line */}
          {!found ? (
            <span className="animate-scan absolute inset-x-3 top-3 h-0.5 rounded-full bg-primary shadow-[0_0_16px_2px_var(--color-primary)]" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="animate-pop flex size-16 items-center justify-center rounded-full bg-success text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="size-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          )}
        </div>
        <p className="mt-8 text-sm text-white/70">
          {found ? "Kòd jwenn! N ap ouvri..." : "Mete kòd QR la nan kad la"}
        </p>
      </div>

      {/* Bottom actions */}
      <div className="relative flex items-center justify-center pb-12">
        <button className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur transition active:scale-95">
          <ImageIcon className="size-4" />
          Chwazi nan galri
        </button>
      </div>
    </div>
  );
}
