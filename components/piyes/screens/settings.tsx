// components/piyes/screens/settings.tsx
//
// Paramèt = KONFIGIRASYON (lou / enpòtan).
// Tèm, polis, sekirite, kle, legal, sipò, dekonekte.
// Identité + aksyon rapid → profile.tsx.

"use client";

import { useRef, useState } from "react";
import {
  ChevronRight,
  Bell,
  Shield,
  Eye,
  FileText,
  Info,
  HelpCircle,
  KeyRound,
  Lock,
  Globe,
  SlidersHorizontal,
  Headset,
  MessageSquareHeart,
  Palette,
  ALargeSmall,
  QrCode,
  LogOut,
  Check,
  User,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Avatar } from "../avatar";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { useScrollRestore } from "@/lib/scroll-restore";
import { appConfig } from "@/lib/data/config";
import { currentUser } from "@/lib/data/user";
import {
  THEMES,
  FONT_SIZES,
  getTheme,
  applyTheme,
  getFontSize,
  applyFontSize,
  type ThemeId,
  type FontSizeId,
} from "@/lib/appearance";
import { cn } from "@/lib/utils";

type Row = {
  label: string;
  hint?: string;
  to?: Parameters<ReturnType<typeof useNav>["push"]>[0];
  legalType?: "about" | "terms" | "privacy";
  Icon: typeof Bell;
};

export function SettingsScreen() {
  const { push, back, reset } = useNav();
  const { showToast } = useToast();
  const [theme, setTheme] = useState<ThemeId>(getTheme());
  const [fontSize, setFontSize] = useState<FontSizeId>(getFontSize());
  const [logoutTarget, setLogoutTarget] = useState<"one" | "all" | null>(null);
  const logoutAllRef = useRef(false);

  // POST /auth/logout · /auth/logout-all (mock) — retour à l'accueil public.
  const doLogout = () => {
    setLogoutTarget(null);
    showToast(
      logoutAllRef.current ? "Tout sesyon yo fèmen." : "Ou dekonekte.",
      "success",
    );
    reset("welcome");
  };

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: "Sekirite",
      rows: [
        {
          Icon: Lock,
          label: "Sekirite ak PIN",
          hint: "Kòd sekrè, sesyon",
          to: "security",
        },
        {
          Icon: Shield,
          label: "Paramèt notifikasyon",
          to: "notifications-settings",
        },
        { Icon: Eye, label: "Vi prive", to: "privacy-settings" },
      ],
    },
    {
      title: "Kont & kle",
      rows: [
        {
          Icon: KeyRound,
          label: "Kle peman (@tag, imèl…)",
          to: "keys-management",
        },
        { Icon: Globe, label: "Kle API · Open Banking", to: "open-banking" },
      ],
    },
    {
      title: "Sou piYès",
      rows: [
        { Icon: Info, label: "Sou piYès", legalType: "about", to: "legal" },
        {
          Icon: FileText,
          label: "Kondisyon yo",
          legalType: "terms",
          to: "legal",
        },
        {
          Icon: Eye,
          label: "Règleman sou vi prive a",
          legalType: "privacy",
          to: "legal",
        },
      ],
    },
    {
      title: "Sipò",
      rows: [
        { Icon: HelpCircle, label: "Èd ak sipò", to: "help-center" },
        { Icon: Headset, label: "Kontakte sipò", to: "support" },
        { Icon: MessageSquareHeart, label: "Fè yon fidbak", to: "feedback" },
      ],
    },
    {
      title: "Avanse",
      rows: [
        {
          Icon: SlidersHorizontal,
          label: "Paramèt avanse",
          hint: "Debug, sante API",
          to: "advanced",
        },
      ],
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt" onBack={back} />

      <div
        ref={useScrollRestore("settings")}
        className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-32"
      >
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* ===== Profil — mène vers le Pwofil (identité + aksyon rapid) ===== */}
          <button
            onClick={() => push("profile")}
            className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <User className="size-4.5" strokeWidth={2.1} />
            </span>
            <span className="flex-1 font-semibold">Pwofil mwen</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>

          {/* ===== Aparans (tèm + polis) ===== */}
          <section id="settings-appearance">
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Aparans
            </p>
            <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Palette className="size-4 text-muted-foreground" /> Tèm
              </p>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((t) => {
                  const on = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        applyTheme(t.id);
                      }}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 transition-all active:scale-95",
                        on
                          ? "border-primary bg-primary/5"
                          : "border-transparent bg-secondary",
                      )}
                    >
                      <span
                        className="flex size-7 items-center justify-center rounded-full"
                        style={{ backgroundColor: t.swatch }}
                      >
                        {on ? (
                          // eslint-disable-next-line -- check icon
                          <Check
                            className="size-4 text-white drop-shadow"
                            strokeWidth={3}
                          />
                        ) : null}
                      </span>
                      <span className="text-[11px] font-bold">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <p
                id="settings-fontsize"
                className="mb-3 mt-5 flex items-center gap-2 text-sm font-semibold"
              >
                <ALargeSmall className="size-4 text-muted-foreground" /> Gwosè
                tekswa
              </p>
              <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
                {FONT_SIZES.map((f) => {
                  const on = fontSize === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFontSize(f.id);
                        applyFontSize(f.id);
                      }}
                      className={cn(
                        "rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95",
                        on
                          ? "bg-card text-primary shadow-sm ring-1 ring-primary/20"
                          : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ===== Kòd QR → écran dédié my-qr-code ===== */}
          <button
            type="button"
            id="settings-qr"
            onClick={() => push("my-qr-code")}
            className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <QrCode className="size-4.5" strokeWidth={2.1} />
            </span>
            <span className="flex-1 font-semibold">Kòd QR peman pèmanan</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>

          {/* ===== Groupes de configuration ===== */}
          {groups.map((group) => (
            <section key={group.title}>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </p>
              <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
                {group.rows.map((row, i) => {
                  const Icon = row.Icon;
                  return (
                    <button
                      key={row.label}
                      onClick={() =>
                        push(
                          row.to!,
                          row.legalType ? { legalType: row.legalType } : {},
                        )
                      }
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary active:bg-muted"
                      style={{
                        borderTop:
                          i === 0 ? undefined : "1px solid var(--color-border)",
                      }}
                    >
                      <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                        <Icon className="size-4.5" strokeWidth={2.1} />
                      </span>
                      <span className="flex-1 font-semibold">{row.label}</span>
                      {row.hint && (
                        <span className="truncate text-sm text-muted-foreground">
                          {row.hint}
                        </span>
                      )}
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* ===== Déconnexion — action lourde, vit ici ===== */}
          <button
            id="settings-logout"
            onClick={() => {
              logoutAllRef.current = false;
              setLogoutTarget("one");
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-destructive/8 py-3.5 font-bold text-destructive transition active:scale-[0.98]"
          >
            <LogOut className="size-4" />
            Dekonekte
          </button>
          <button
            onClick={() => {
              logoutAllRef.current = true;
              setLogoutTarget("all");
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-secondary py-3.5 text-sm font-semibold text-muted-foreground transition active:scale-[0.98]"
          >
            <LogOut className="size-4" />
            Dekonekte tout sesyon
          </button>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            {appConfig.appName} · vèsyon {appConfig.version}
          </p>
        </div>
      </div>

      {/* Logout confirmation modal */}
      {logoutTarget ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setLogoutTarget(null)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <LogOut className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">
                {logoutTarget === "all"
                  ? "Fèmen tout sesyon yo?"
                  : "Dekonekte?"}
              </h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                {logoutTarget === "all"
                  ? "Ou ap dekonekte sou tout aparèy konesi kont ou a."
                  : "Ou pral bezwen konekte ankò pou sèvi ak kont ou."}
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={doLogout}
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-destructive text-base font-bold text-white shadow-lg shadow-destructive/25 transition-all active:scale-[0.97]"
                >
                  Wi, {logoutTarget === "all" ? "fèmen tout" : "dekonekte"}
                </button>
                <button
                  type="button"
                  onClick={() => setLogoutTarget(null)}
                  className="flex h-14 w-full items-center justify-center rounded-2xl bg-secondary text-base font-bold transition-all active:scale-[0.97]"
                >
                  Anile
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
