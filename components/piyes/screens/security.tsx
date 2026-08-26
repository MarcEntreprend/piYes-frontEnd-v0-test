"use client";

import { useEffect, useState } from "react";
import {
  Lock,
  ScanFace,
  Fingerprint,
  KeyRound,
  Smartphone,
  ChevronRight,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { PrimaryButton } from "../primary-button";
import { PinOverlay } from "../pin-overlay";
import { Toggle } from "../toggle";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { appConfig } from "@/lib/data/config";
import { currentUser, setDemoPin } from "@/lib/data/user";
import { mockUserDeleted } from "@/data";
import { cn } from "@/lib/utils";

export function SecurityScreen() {
  const defaults = appConfig.securityDefaults;
  const { showToast } = useToast();
  const { reset } = useNav();
  const [faceId, setFaceId] = useState(defaults.faceId);
  const [fingerprint, setFingerprint] = useState(defaults.fingerprint);
  const [confirmSend, setConfirmSend] = useState(defaults.confirmSend);
  // DELETE /user/delete — confirmation sheet.
  const [showDelete, setShowDelete] = useState(false);
  const [deleteArmed, setDeleteArmed] = useState(false);
  // Changement PIN — 3 étapes chaînées : vérifier actuel → créer nouveau → confirmer.
  // Chaque étape est annulable indépendamment.
  const [pinStage, setPinStage] = useState<"verify" | "setup" | null>(null);
  // Sessions appareils — GET /user/sessions (mock) avec suppression + persistance.
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [devices, setDevices] = useState<{ id: string; name: string; location: string; lastActive: string; current: boolean }[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('piyes-devices') ?? '[]');
      return saved.length > 0 ? saved : appConfig.connectedDevicesList;
    } catch {
      return appConfig.connectedDevicesList;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('piyes-devices', JSON.stringify(devices));
    } catch {
      /* noop */
    }
  }, [devices]);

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
    {
      icon: KeyRound,
      label: "Chanje kòd sekrè (PIN)",
      onClick: () => setPinStage('verify'),
      id: "security-changepin",
    },
    {
      icon: Smartphone,
      label: "Aparèy ki konekte",
      hint: `${devices.length} aparèy`,
      onClick: () => setSessionsOpen(true),
      id: "security-sessions",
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
                id={(a as { id?: string }).id}
                onClick={a.onClick}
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

        {/* Danger zone — DELETE /user/delete */}
        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-destructive">
          Zòn danje
        </h2>
        <button
          type="button"
          id="security-danger"
          onClick={() => {
            setShowDelete(true);
            setDeleteArmed(false);
          }}
          className="flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-destructive/25 transition active:scale-[0.98]"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <Trash2 className="size-4.5" strokeWidth={2.1} />
          </span>
          <span className="flex-1 font-semibold text-destructive">Efase kont mwen</span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>
      </div>

      {/* Delete account sheet */}
      {showDelete ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowDelete(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-destructive/12 text-destructive">
                <Trash2 className="size-6" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Efase kont ou?</h2>
              <p className="mt-1 max-w-72 text-sm leading-relaxed text-muted-foreground">
                Kont <span className="font-bold">{currentUser.tag}</span> ap efase definitivman,
                ansanm ak balans ou, istwa ou ak kontak ou. Aksyon sa a pa ka defèt.
              </p>
              {deleteArmed ? (
                <p className="mt-4 rounded-2xl bg-destructive/10 px-4 py-2 text-xs font-bold text-destructive">
                  {mockUserDeleted.message}
                </p>
              ) : null}
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  className={cn("bg-destructive shadow-destructive/25")}
                  onClick={() =>
                    deleteArmed
                      ? (setShowDelete(false), showToast("Kont ou efase.", "info"), reset("welcome"))
                      : setDeleteArmed(true)
                  }
                >
                  {deleteArmed ? "Fèmen" : "Wi, efase kont mwen"}
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setShowDelete(false)}>
                  Anile
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Changement PIN — PinOverlay setup */}
      {/* Étape 1 : vérifier le PIN actuel */}
      {pinStage === "verify" ? (
        <PinOverlay
          mode="verify"
          reason="Pou chanje kòd sekrè ou"
          onSuccess={() => setPinStage("setup")}
          onCancel={() => setPinStage(null)}
        />
      ) : null}

      {/* Étape 2 : créer + confirmer le nouveau PIN */}
      {pinStage === "setup" ? (
        <PinOverlay
          mode="setup"
          onSuccess={(newPin) => {
            // POST /user/pin (mock) - le nouveau PIN est actif immédiatement.
            setDemoPin(newPin);
            setPinStage(null);
            showToast("Kòd sekrè ou chanje!", "success");
          }}
          onCancel={() => setPinStage(null)}
        />
      ) : null}

      {/* Sessions appareils — GET/DELETE /user/sessions (mock) */}
      {sessionsOpen ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setSessionsOpen(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative max-h-[75%] overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Smartphone className="size-5 text-primary" /> Aparèy konekte
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dekonekte yon aparèy ou pa rekonèt touswit.
            </p>
            <div className="mt-4 space-y-2">
              {devices.map((d) => (
                <div key={d.id} className="flex items-center gap-3 rounded-2xl bg-secondary p-3.5">
                  <Smartphone className={cn("size-5 shrink-0", d.current ? "text-success" : "text-muted-foreground")} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold leading-tight">{d.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {d.location} · {d.lastActive}
                    </p>
                  </div>
                  {d.current ? (
                    <span className="rounded-full bg-success/12 px-2.5 py-1 text-[11px] font-bold text-success">
                      Kounye a
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDevices((ds) => ds.filter((x) => x.id !== d.id));
                        showToast(`${d.name} dekonekte.`, "info");
                      }}
                      className="shrink-0 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive transition active:scale-95"
                    >
                      Retire
                    </button>
                  )}
                </div>
              ))}
            </div>
            <PrimaryButton
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setSessionsOpen(false);
                showToast("Tout lòt sesyon yo fèmen.", "success");
              }}
            >
              Dekonekte tout lòt sesyon
            </PrimaryButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
