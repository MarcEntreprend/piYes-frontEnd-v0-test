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
  ShieldAlert,
  QrCode,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { PrimaryButton } from "../primary-button";
import { PinOverlay } from "../pin-overlay";
import { Toggle } from "../toggle";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { appConfig } from "@/lib/data/config";
import { currentUser, setDemoPin, getDemoPin } from "@/lib/data/user";
import { mockUserDeleted, mockOtpCodes } from "@/data";
import { cn } from "@/lib/utils";

type Device = {
  id: string;
  name: string;
  location: string;
  lastActive: string;
  current: boolean;
};

// Secret TOTP de démo — en prod il vient du backend (POST /auth/mfa/setup).
const TOTP_SECRET = "JBSWY3DPEHPK3PXP";
const otpAuthUri = `otpauth://totp/piYes:${currentUser.tag}?secret=${TOTP_SECRET}&issuer=piYes`;

export function SecurityScreen() {
  const defaults = appConfig.securityDefaults;
  const { showToast } = useToast();
  const { reset } = useNav();
  const [faceId, setFaceId] = useState(defaults.faceId);
  const [fingerprint, setFingerprint] = useState(defaults.fingerprint);
  const [confirmSend, setConfirmSend] = useState(defaults.confirmSend);

  // ── MFA / TOTP (miroir BDD : User.mfaEnabled) — persisté localement
  const [mfaOn, setMfaOn] = useState(
    () => localStorage.getItem("piyes-mfa") === "1",
  );
  const [totpOpen, setTotpOpen] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [mfaBanner, setMfaBanner] = useState<"on" | "off" | null>(null);

  // DELETE /user/delete — confirmation sheet.
  const [showDelete, setShowDelete] = useState(false);
  const [deleteArmed, setDeleteArmed] = useState(false);

  // Changement PIN — 3 étapes : vérifier actuel → créer nouveau (+ confirmer).
  // Alternative « Bliye PIN » : OTP → création directe (sans connaître l'ancien).
  const [pinStage, setPinStage] = useState<
    "verify" | "setup" | "forgot-otp" | null
  >(null);

  // Suppression PIN — warning modal (User.pinHash nullable côté BDD).
  const [showRemovePin, setShowRemovePin] = useState(false);

  // Sessions appareils — GET/DELETE /user/sessions (mock persistant).
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [devices, setDevices] = useState<Device[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("piyes-devices") ?? "[]");
      return saved.length > 0 ? saved : appConfig.connectedDevicesList;
    } catch {
      return appConfig.connectedDevicesList;
    }
  });
  // Confirmation avant révocation d'une session (port v0).
  const [revokeTarget, setRevokeTarget] = useState<Device | null>(null);
  // Confirmation avant fermeture de toutes les autres sessions.
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("piyes-devices", JSON.stringify(devices));
    } catch {
      /* noop */
    }
  }, [devices]);

  useEffect(() => {
    if (!mfaBanner) return;
    const t = setTimeout(() => setMfaBanner(null), 3200);
    return () => clearTimeout(t);
  }, [mfaBanner]);

  const otherSessions = devices.filter((d) => !d.current);

  const revokeDevice = (d: Device) => {
    setDevices((ds) => ds.filter((x) => x.id !== d.id));
    setRevokeTarget(null);
    showToast(`${d.name} dekonekte.`, "info");
  };

  const logoutAllOthers = () => {
    setDevices((ds) => ds.filter((d) => d.current));
    setConfirmLogoutAll(false);
    setSessionsOpen(false);
    showToast("Tout lòt sesyon yo fèmen.", "success");
  };

  /** Active la MFA après vérification du code TOTP (démo : mockOtpCodes.sessionOtp). */
  const confirmTotp = () => {
    if (totpCode.trim() !== mockOtpCodes.sessionOtp) {
      showToast("Kòd la pa bon — eseye ankò.", "error");
      setTotpCode("");
      return;
    }
    setMfaOn(true);
    localStorage.setItem("piyes-mfa", "1");
    setTotpOpen(false);
    setTotpCode("");
    setMfaBanner("on");
  };

  const disableMfa = () => {
    setMfaOn(false);
    localStorage.setItem("piyes-mfa", "0");
    setMfaBanner("off");
  };

  /** Bliye PIN : après OTP validé, création directe d'un nouveau PIN. */
  const forgotPinOtpValidated = () => {
    setPinStage("setup");
    showToast("Kòd verifye — kreye yon nouvo PIN kounye a.", "success");
  };

  const removePin = () => {
    setDemoPin("");
    try {
      localStorage.setItem("piyes-pinhash-cleared", "1");
    } catch {
      /* noop */
    }
    setShowRemovePin(false);
    showToast("PIN ou retire — sèvi ak biometri oswa kreye yon nouvo youn.", "info");
  };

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
    {
      icon: mfaOn ? ShieldCheck : ShieldAlert,
      label: "Verifikasyon 2 faktè (MFA)",
      hint: mfaOn ? "Aktif — app otantifikatè" : "Ajoute yon kouch sekirite",
      on: mfaOn,
      set: () => (mfaOn ? disableMfa() : (setTotpOpen(true), setTotpCode(""))),
    },
  ];

  const actions = [
    {
      icon: KeyRound,
      label: "Chanje kòd sekrè (PIN)",
      onClick: () => setPinStage("verify"),
      id: "security-changepin",
    },
    ...(getDemoPin()
      ? [
          {
            icon: EyeOff,
            label: "Retire PIN nan",
            onClick: () => setShowRemovePin(true),
            id: "security-removepin",
          },
        ]
      : []),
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
        {/* Bannière statut dynamique */}
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl p-4",
            mfaOn ? "bg-success/10 text-success" : "bg-accent/10 text-accent",
          )}
        >
          <ShieldCheck className="size-6 shrink-0" />
          <div>
            <p className="font-bold leading-tight">
              {mfaOn ? "Kont ou byen pwoteje" : "Niveau sekirite mwayen"}
            </p>
            <p className="text-xs opacity-80">
              {mfaOn
                ? "PIN + MFA + biometri aktif."
                : "Aktive MFA pou plis pwoteksyon."}
            </p>
          </div>
        </div>

        {/* Bannière feedback MFA */}
        {mfaBanner ? (
          <div
            className={cn(
              "animate-rise mt-2 rounded-2xl px-4 py-2.5 text-xs font-bold",
              mfaBanner === "on"
                ? "bg-success/12 text-success"
                : "bg-secondary text-muted-foreground",
            )}
          >
            {mfaBanner === "on"
              ? "✓ MFA aktif — pwochen koneksyon ap mande kòd otantifikatè a."
              : "MFA dezaktive."}
          </div>
        ) : null}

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
                  <Icon
                    className={cn(
                      "size-4.5",
                      t.icon === ShieldCheck && "text-success",
                    )}
                    strokeWidth={2.1}
                  />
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
                  <span className="text-sm text-muted-foreground">{a.hint}</span>
                ) : null}
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            );
          })}
          {/* Bliye PIN — chemin récupération OTP (port v0) */}
          <button
            type="button"
            onClick={() => setPinStage("forgot-otp")}
            className="w-full px-4 py-3 text-left text-sm font-semibold text-primary hover:underline"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            Bliye PIN ou?
          </button>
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
          <span className="flex-1 font-semibold text-destructive">
            Efase kont mwen
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>
      </div>

      {/* ── TOTP setup sheet (QR + clé manuelle + vérification 6 chiffres) ── */}
      {totpOpen ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setTotpOpen(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative max-h-[88%] overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <QrCode className="size-5 text-primary" /> Anstale otantifikatè
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                1. Ouvri Google Authenticator oswa Authy sou telefòn ou.
              </li>
              <li>2. Eskane QR sa a oswa antre kle manyèl la.</li>
              <li>3. Antre kòd 6 chif app la montre pou konfime.</li>
            </ol>

            <div className="mt-5 flex justify-center rounded-3xl bg-white p-4 shadow-inner">
              <QRCodeSVG value={otpAuthUri} size={168} fgColor="#1e2430" level="M" />
            </div>

            <button
              type="button"
              onClick={() => setShowSecret((s) => !s)}
              className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl border border-dashed border-border px-4 py-3 text-left transition active:scale-[0.98]"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  Kle manyèl (si eskèt pa mache)
                </p>
                <p className="truncate font-mono text-sm font-bold tracking-wider">
                  {showSecret
                    ? TOTP_SECRET.match(/.{1,4}/g)?.join(" ")
                    : "•••• •••• •••• ••••"}
                </p>
              </div>
              {showSecret ? (
                <EyeOff className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <Eye className="size-4 shrink-0 text-muted-foreground" />
              )}
            </button>

            {/* Saisie code 6 chiffres */}
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">
                Kòd verifikasyon
              </span>
              <input
                value={totpCode}
                onChange={(e) =>
                  setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                inputMode="numeric"
                autoFocus
                placeholder="••••••"
                className="h-14 w-full rounded-2xl border border-input bg-card text-center font-mono text-2xl font-extrabold tracking-[0.4em] outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
              />
            </label>
            <p className="mt-2 rounded-xl bg-secondary px-3 py-2 text-center text-xs text-muted-foreground">
              Mòd demo — kòd la se{' '}
              <span className="font-mono font-bold text-foreground">
                {mockOtpCodes.sessionOtp}
              </span>
            </p>

            <div className="mt-5 space-y-2">
              <PrimaryButton disabled={totpCode.length !== 6} onClick={confirmTotp}>
                Verifye epi aktive MFA
              </PrimaryButton>
              <PrimaryButton variant="secondary" onClick={() => setTotpOpen(false)}>
                Anile
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Retirer PIN — warning modal ── */}
      {showRemovePin ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowRemovePin(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <Lock className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Retire PIN nan?</h2>
              <p className="mt-1 max-w-72 text-sm leading-relaxed text-muted-foreground">
                San PIN, sèl biometri pral pwoteje aplikasyon an. Ou ka kreye yon
                nouvo PIN nenpòt lè isit la.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  className="bg-destructive shadow-destructive/25"
                  onClick={removePin}
                >
                  Wi, retire PIN lan
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setShowRemovePin(false)}>
                  Anile
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Delete account sheet ── */}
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
                Kont <span className="font-bold">{currentUser.tag}</span> ap efase
                definitivman, ansanm ak balans ou, istwa ou ak kontak ou. Aksyon sa a
                pa ka defèt.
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
                      ? (setShowDelete(false),
                        showToast("Kont ou efase.", "info"),
                        reset("welcome"))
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

      {/* ── Changement PIN — étapes chaînées (meilleure solution V1 conservée) ── */}
      {pinStage === "verify" ? (
        <PinOverlay
          mode="verify"
          reason="Pou chanje kòd sekrè ou"
          onSuccess={() => setPinStage("setup")}
          onCancel={() => setPinStage(null)}
        />
      ) : null}

      {pinStage === "setup" ? (
        <PinOverlay
          mode="setup"
          onSuccess={(newPin) => {
            setDemoPin(newPin);
            setPinStage(null);
            showToast("Kòd sekrè ou chanje!", "success");
          }}
          onCancel={() => setPinStage(null)}
        />
      ) : null}

      {/* ── Bliye PIN : vérification OTP puis création directe ── */}
      {pinStage === "forgot-otp" ? (
        <ForgotPinOtpSheet
          onClose={() => setPinStage(null)}
          onVerified={forgotPinOtpValidated}
        />
      ) : null}

      {/* ── Sessions appareils ── */}
      {sessionsOpen ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => {
              setSessionsOpen(false)
              setConfirmLogoutAll(false)
            }}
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
                <div
                  key={d.id}
                  className="flex items-center gap-3 rounded-2xl bg-secondary p-3.5"
                >
                  <Smartphone
                    className={cn(
                      "size-5 shrink-0",
                      d.current ? "text-success" : "text-muted-foreground",
                    )}
                  />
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
                      onClick={() => setRevokeTarget(d)}
                      className="shrink-0 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive transition active:scale-95"
                    >
                      Retire
                    </button>
                  )}
                </div>
              ))}
            </div>
            {otherSessions.length > 0 ? (
              confirmLogoutAll ? (
                <div className="mt-4 rounded-2xl bg-secondary p-4 text-center">
                  <p className="text-sm font-semibold">
                    Fèmen {otherSessions.length} lòt sesyon{otherSessions.length > 1 ? "yo" : ""}?
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <PrimaryButton onClick={logoutAllOthers}>
                      Wi, fèmen yo
                    </PrimaryButton>
                    <PrimaryButton
                      variant="secondary"
                      onClick={() => setConfirmLogoutAll(false)}
                    >
                      Anile
                    </PrimaryButton>
                  </div>
                </div>
              ) : (
                <PrimaryButton
                  variant="secondary"
                  className="mt-4"
                  onClick={() => setConfirmLogoutAll(true)}
                >
                  <LogOut className="size-4.5" />
                  Dekonekte tout lòt sesyon
                </PrimaryButton>
              )
            ) : null}
          </div>
        </div>
      ) : null}

      {/* ── Confirmation révocation session individuelle ── */}
      {revokeTarget ? (
        <div className="absolute inset-0 z-[60] flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Anile"
            onClick={() => setRevokeTarget(null)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <Smartphone className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">
                Dekonekte {revokeTarget.name}?
              </h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                Sesyon nan ap fèmen touswit sou aparèy sa a.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  className="bg-destructive shadow-destructive/25"
                  onClick={() => revokeDevice(revokeTarget)}
                >
                  Wi, dekonekte l
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setRevokeTarget(null)}>
                  Anile
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Feuille OTP pour le chemin « Bliye PIN » — démo : mockOtpCodes.resetOtp. */
function ForgotPinOtpSheet({
  onClose,
  onVerified,
}: {
  onClose: () => void
  onVerified: () => void
}) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)

  const submit = () => {
    if (code === mockOtpCodes.resetOtp) {
      onVerified()
    } else {
      setError(true)
      setCode('')
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        <h2 className="text-lg font-extrabold">Bliye PIN — verifikasyon</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Nou voye yon kòd 6 chif sou imèl ou. Antre l pou reyenstalasyon PIN.
        </p>
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
            setError(false)
          }}
          onKeyDown={(e) => e.key === 'Enter' && code.length === 6 && submit()}
          inputMode="numeric"
          autoFocus
          placeholder="••••••"
          className={cn(
            'mt-4 h-14 w-full rounded-2xl border bg-card text-center font-mono text-2xl font-extrabold tracking-[0.4em] outline-none focus:ring-4',
            error
              ? 'border-destructive focus:ring-destructive/12'
              : 'border-input focus:border-primary focus:ring-primary/12',
          )}
        />
        {error ? (
          <p className="mt-2 text-xs font-bold text-destructive">
            Kòd pa kòrèk — eseye ankò.
          </p>
        ) : (
          <p className="mt-2 rounded-xl bg-secondary px-3 py-2 text-center text-xs text-muted-foreground">
            Mòd demo — kòd la se{' '}
            <span className="font-mono font-bold text-foreground">
              {mockOtpCodes.resetOtp}
            </span>
          </p>
        )}
        <div className="mt-5 space-y-2">
          <PrimaryButton disabled={code.length !== 6} onClick={submit}>
            Verifye kòd la
          </PrimaryButton>
          <PrimaryButton variant="secondary" onClick={onClose}>
            Anile
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
