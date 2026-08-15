"use client";

import { useState } from "react";
import {
  Lock,
  ScanFace,
  Fingerprint,
  KeyRound,
  Smartphone,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { appConfig } from "@/lib/data/config";
import { cn } from "@/lib/utils";

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
        on ? "bg-primary" : "bg-input",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-6 rounded-full bg-white shadow transition-transform",
          on ? "translate-x-5.5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

export function SecurityScreen() {
  const defaults = appConfig.securityDefaults;
  const [faceId, setFaceId] = useState(defaults.faceId);
  const [fingerprint, setFingerprint] = useState(defaults.fingerprint);
  const [confirmSend, setConfirmSend] = useState(defaults.confirmSend);

  const toggles = [
    {
      icon: ScanFace,
      label: "Face ID",
      hint: "Louvri app la ak figi ou",
      on: faceId,
      set: () => setFaceId((v) => !v),
    },
    {
      icon: Fingerprint,
      label: "Anprint dijital",
      hint: "Louvri ak dwèt ou",
      on: fingerprint,
      set: () => setFingerprint((v) => !v),
    },
    {
      icon: Lock,
      label: "Konfime chak peman",
      hint: "Mande PIN pou chak voye",
      on: confirmSend,
      set: () => setConfirmSend((v) => !v),
    },
  ];

  const actions = [
    { icon: KeyRound, label: "Chanje kòd sekrè (PIN)" },
    {
      icon: Smartphone,
      label: "Aparèy ki konekte",
      hint: `${appConfig.connectedDevices} aparèy`,
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Sekirite" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="flex items-center gap-3 rounded-2xl bg-success/10 p-4 text-success">
          <ShieldCheck className="size-6 shrink-0" />
          <div>
            <p className="font-bold leading-tight">Kont ou byen pwoteje</p>
            <p className="text-xs opacity-80">Tout sekirite ou aktive.</p>
          </div>
        </div>

        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Otantifikasyon
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {toggles.map((t, i) => {
            const Icon = t.icon;
            return (
              <div
                key={t.label}
                className="flex items-center gap-3 px-4 py-3.5"
                style={{
                  borderTop:
                    i === 0 ? undefined : "1px solid var(--color-border)",
                }}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon className="size-4.5" strokeWidth={2.1} />
                </span>
                <div className="flex-1">
                  <p className="font-semibold leading-tight">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{t.hint}</p>
                </div>
                <Toggle on={t.on} onToggle={t.set} />
              </div>
            );
          })}
        </div>

        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Jesyon
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {actions.map((a, i) => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                style={{
                  borderTop:
                    i === 0 ? undefined : "1px solid var(--color-border)",
                }}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon className="size-4.5" strokeWidth={2.1} />
                </span>
                <span className="flex-1 font-semibold">{a.label}</span>
                {a.hint ? (
                  <span className="text-sm text-muted-foreground">
                    {a.hint}
                  </span>
                ) : null}
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
