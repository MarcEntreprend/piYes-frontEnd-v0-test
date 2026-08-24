// components\piyes\screens\profile.tsx

"use client";

import { useRef, useState } from "react";
import { useToast } from "../toast";
import {
  ShieldCheck,
  BadgeCheck,
  Bell,
  CreditCard,
  Globe,
  CircleHelp,
  LogOut,
  ChevronRight,
  QrCode,
  Lock,
  UserCheck,
  Eye,
  KeyRound,
  TicketPercent,
  Users,
  Settings,
  Info,
  FileText,
  Shield,
  Check,
  X,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { TabBar } from "../tab-bar";
import { Avatar } from "../avatar";
import { useNav } from "../navigation";
import { currentUser } from "@/lib/data/user";
import { appConfig } from "@/lib/data/config";
import { cn } from "@/lib/utils";
import type { ScreenName } from "../navigation";

type Row = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  hint?: string;
  to?: ScreenName;
  legalType?: "about" | "terms" | "privacy";
  onClick?: () => void;
  danger?: boolean;
  /** id pour surlignage depuis la recherche globale */
  id?: string;
};

const LANGUAGES = [
  { id: "ht", label: "Kreyòl Ayisyen" },
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];

export function ProfileScreen() {
  const { push, reset } = useNav();
  const { showToast } = useToast();
  const [showLanguage, setShowLanguage] = useState(false);
  const [language, setLanguage] = useState(
    () => localStorage.getItem("piyes-lang") ?? "ht",
  );
  const [logoutTarget, setLogoutTarget] = useState<"one" | "all" | null>(null);

  // POST /auth/logout · /auth/logout-all (mock) — retour à l'accueil public.
  const doLogout = () => {
    setLogoutTarget(null);
    showToast(
      logoutAllRef.current
        ? "Tout sesyon yo fèmen."
        : "Ou dekonekte.",
      "success",
    );
    reset("welcome");
  };
  const logoutAllRef = useRef(false);

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: "Kont",
      rows: [
        {
          icon: Lock,
          label: "Sekirite ak kòd sekrè",
          hint: "PIN, Face ID",
          to: "security",
        },
        { icon: CreditCard, label: "Bank ak MonCash", to: "wallet" },
        { icon: QrCode, label: "Kòd QR mwen", to: "receive" },
        { icon: UserCheck, label: "Verifye idantite", to: "identity-verification" },
        { icon: KeyRound, label: "Kle API", to: "keys-management" },
        { icon: Users, label: "Kontak", to: "contacts" },
        { icon: Settings, label: "Paramèt", to: "settings" },
      ],
    },
    {
      title: "Preferans",
      rows: [
        { icon: Eye, label: "Vi prive", to: "privacy-settings" },
        { icon: TicketPercent, label: "Pwomosyon", to: "promotions" },
        { icon: Bell, label: "Notifikasyon", to: "notifications" },
        {
          icon: Globe,
          label: "Lang",
          hint: LANGUAGES.find((l) => l.id === language)?.label ?? appConfig.defaultLanguage,
          onClick: () => setShowLanguage(true),
          id: "profile-language",
        },
        { icon: CircleHelp, label: "Èd ak sipò", to: "help-center" },
      ],
    },
    {
      title: "Sou piYès",
      rows: [
        { icon: Info, label: "Sou piYès", legalType: "about", to: "legal" },
        { icon: FileText, label: "Kondisyon yo", legalType: "terms", to: "legal" },
        { icon: Shield, label: "Règleman sou vi prive a", legalType: "privacy", to: "legal" },
      ],
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-28 pt-2">
        <h1 className="text-2xl font-extrabold tracking-tight">Pwofil</h1>

        {/* Identity card */}
        <button
          onClick={() => push("profile-info")}
          className="mt-5 flex w-full items-center gap-4 rounded-3xl bg-card p-5 text-left ring-1 ring-border transition active:scale-[0.98]"
        >
          <Avatar
            initials={currentUser.initials}
            color={currentUser.avatarColor}
            src={currentUser.avatarUrl}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-lg font-extrabold leading-tight">
                {currentUser.fullName}
              </p>
              {currentUser.verified ? (
                <BadgeCheck className="size-4 shrink-0 text-primary" />
              ) : null}
            </div>
            <p className="text-sm font-semibold text-primary">
              {currentUser.tag}
            </p>
            <p className="text-xs text-muted-foreground">{currentUser.phone}</p>
          </div>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </button>

        {/* Verified banner */}
        <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-success/10 px-4 py-3 text-success">
          <ShieldCheck className="size-5 shrink-0" />
          <p className="text-sm font-semibold">Idantite ou verifye</p>
        </div>

        {groups.map((group) => (
          <div key={group.title} className="mt-6">
            <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {group.title}
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {group.rows.map((row, i) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.label}
                    id={row.id}
                    onClick={() =>
                      row.onClick
                        ? row.onClick()
                        : row.to && push(row.to, row.legalType ? { legalType: row.legalType } : {})
                    }
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                    style={{
                      borderTop:
                        i === 0 ? undefined : "1px solid var(--color-border)",
                    }}
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Icon className="size-4.5" strokeWidth={2.1} />
                    </span>
                    <span className="flex-1 font-semibold">{row.label}</span>
                    {row.hint ? (
                      <span className="text-sm text-muted-foreground">
                        {row.hint}
                      </span>
                    ) : null}
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Logout */}
        <button
          id="profile-logout"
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

      <TabBar active="settings" />

      {/* Logout confirmation */}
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

      {/* Language sheet */}
      {showLanguage ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowLanguage(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Chwazi yon lang</h2>
              <button
                type="button"
                onClick={() => setShowLanguage(false)}
                className="flex size-9 items-center justify-center rounded-full bg-secondary"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {LANGUAGES.map((l) => {
                const on = language === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setLanguage(l.id);
                      localStorage.setItem("piyes-lang", l.id);
                      setShowLanguage(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition",
                      on ? "bg-primary/6 ring-primary" : "bg-secondary ring-transparent",
                    )}
                  >
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Globe className="size-4.5" strokeWidth={2.2} />
                    </span>
                    <span className="flex-1 font-semibold">{l.label}</span>
                    {on ? (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
