// components/piyes/screens/profile.tsx
//
// Pwofil = IDENTITÈ + aksyon rapid + preferans lejè.
// Tout sa ki konfigirasyon lou (tèm, sekirite, kle, legal, dekonekte)
// viv nan settings.tsx — aksede via « Paramèt konplè ».

"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  CreditCard,
  Globe,
  QrCode,
  SlidersHorizontal,
  TicketPercent,
  Users,
  UserCheck,
  Check,
  X,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header"; // 👈 AJOUTÉ
import { Avatar } from "../avatar";
import { useNav } from "../navigation";
import { currentUser } from "@/lib/data/user";
import { appConfig } from "@/lib/data/config";
import { useScrollRestore } from "@/lib/scroll-restore";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { id: "ht", label: "Kreyòl Ayisyen" },
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];

type Row = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  hint?: string;
  to?: Parameters<ReturnType<typeof useNav>["push"]>[0];
  onClick?: () => void;
  /** id pour surlignage depuis la recherche globale */
  id?: string;
};

export function ProfileScreen() {
  const { push, back } = useNav(); // 👈 AJOUTÉ back
  const [showLanguage, setShowLanguage] = useState(false);
  const [language, setLanguage] = useState(
    () => localStorage.getItem("piyes-lang") ?? "ht",
  );

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: "Aksyon rapid",
      rows: [
        {
          icon: QrCode,
          label: "Kòd QR mwen",
          hint: "Resevwa lajan",
          to: "my-qr-code",
        },
        { icon: Users, label: "Kontak", to: "contacts" },
        { icon: CreditCard, label: "Bank ak MonCash", to: "wallet" },
        {
          icon: UserCheck,
          label: "Verifye idantite",
          to: "identity-verification",
        },
      ],
    },
    {
      title: "Preferans",
      rows: [
        { icon: Bell, label: "Notifikasyon", to: "notifications" },
        { icon: TicketPercent, label: "Pwomosyon", to: "promotions" },
        {
          icon: Globe,
          label: "Lang",
          hint:
            LANGUAGES.find((l) => l.id === language)?.label ??
            appConfig.defaultLanguage,
          onClick: () => setShowLanguage(true),
          id: "profile-language",
        },
      ],
    },
    {
      title: "Plis",
      rows: [
        {
          icon: SlidersHorizontal,
          label: "Paramèt konplè",
          hint: "Tèm, sekirite, kle, legal…",
          to: "settings",
        },
      ],
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Pwofil" onBack={back} /> {/* 👈 AJOUTÉ */}
      <div
        ref={useScrollRestore("profile")}
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pb-28 pt-2"
      >
        {/* Identity card — édition via profile-info */}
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
          <BadgeCheck className="size-5 shrink-0" />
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
                      row.onClick ? row.onClick() : row.to && push(row.to)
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
                      <span className="truncate text-sm text-muted-foreground">
                        {row.hint}
                      </span>
                    ) : null}
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {appConfig.appName} · vèsyon {appConfig.version}
        </p>
      </div>
      {/* Language sheet — préférence légère, vit ici */}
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
                      on
                        ? "bg-primary/6 ring-primary"
                        : "bg-secondary ring-transparent",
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
