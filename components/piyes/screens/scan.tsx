// components/piyes/screens/scan.tsx

"use client";

import { useCallback, useState } from "react";
import { Image as ImageIcon, ScanLine } from "lucide-react";
import { QrScanner } from "../qr-scanner";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import type { Contact } from "@/lib/types";

/**
 * Écran de scan — vraie caméra (html5-qrcode) via <QrScanner>.
 * Fallback « démo » si aucune caméra n'est disponible (dev desktop),
 * pour ne jamais casser le flux en environnement sans hardware.
 */

type ParsedQr =
  | { kind: "pay"; tag: string; amount?: number }
  | { kind: "unknown" };

function parsePiyesQr(raw: string): ParsedQr {
  // 1) JSON natif piYès ({type:'pay', to/tag, amount})
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const to = (data.to ?? data.tag) as string | undefined;
    if (typeof to === "string" && to.trim()) {
      return {
        kind: "pay",
        tag: to.startsWith("@") ? to : `@${to}`,
        amount: typeof data.amount === "number" ? data.amount : undefined,
      };
    }
  } catch {
    /* pas du JSON */
  }

  // 2) Deep-link https://piyes.ht/pay?to=@tag&amount=…
  try {
    if (raw.includes("/pay")) {
      const url = new URL(raw);
      const to = url.searchParams.get("to") ?? url.searchParams.get("recipient");
      const amount = url.searchParams.get("amount");
      if (to) {
        return {
          kind: "pay",
          tag: to.startsWith("@") ? to : `@${to}`,
          amount: amount ? Number(amount) || undefined : undefined,
        };
      }
    }
  } catch {
    /* pas une URL valide */
  }

  return { kind: "unknown" };
}

export function ScanScreen() {
  const { back, push } = useNav();
  const { showToast } = useToast();
  const [demoMode, setDemoMode] = useState(false);

  const handleDecoded = useCallback(
    (raw: string) => {
      const parsed = parsePiyesQr(raw);
      if (parsed.kind !== "pay") {
        showToast("QR la pa rekonèt kòm yon kòd peman piYès.", "error");
        return;
      }
      const label = parsed.tag.replace(/^@/, "");
      const contact: Contact = {
        id: `qr_${label}`,
        name: label,
        tag: parsed.tag,
        phone: "",
        initials: label.slice(0, 2).toUpperCase(),
        avatarColor: "primary",
        favorite: false,
      };
      push("send-amount", { contact, amount: parsed.amount });
    },
    [push, showToast],
  );

  // ---------------------------------------------------------- Fallback démo
  if (demoMode) {
    return (
      <div className="relative flex h-full flex-col bg-[#0b1220] text-white">
        <div className="absolute inset-0 bg-linear-to-b from-[#141d2e] via-[#0b1220] to-[#060a12]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-size-[22px_22px]" />

        <div className="relative flex items-center justify-between px-5 pt-12">
          <button
            onClick={back}
            aria-label="Fèmen"
            className="flex size-10 items-center justify-center rounded-full bg-white/10 backdrop-blur transition active:scale-90"
          >
            <ScanLine className="size-5" />
          </button>
          <p className="text-sm font-semibold">Mòd demo</p>
          <div className="size-10" />
        </div>

        <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-10 text-center">
          <p className="text-sm leading-relaxed text-white/70">
            Pa gen kamera disponib sou aparèy sa a. Klike pou simile yon QR
            kòd piYès (demo).
          </p>
          <button
            onClick={() =>
              handleDecoded(
                JSON.stringify({ type: "pay", to: "@naika", amount: undefined }),
              )
            }
            className="rounded-2xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.97]"
          >
            Simile yon QR kòd
          </button>
          <button
            onClick={back}
            className="text-sm font-semibold text-white/60 hover:text-white"
          >
            Retounen
          </button>
        </div>

        <div className="relative flex items-center justify-center pb-12">
          <button
            onClick={() => setDemoMode(false)}
            className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur transition active:scale-95"
          >
            <ImageIcon className="size-4" /> Eseye kamera ankò
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------- Scanner réel
  return (
    <QrScanner
      title="Eskane pou peye"
      onScan={handleDecoded}
      onClose={back}
      onUnavailable={() => setDemoMode(true)}
    />
  );
}
