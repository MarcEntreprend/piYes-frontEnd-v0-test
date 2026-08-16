"use client";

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
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { TabBar } from "../tab-bar";
import { Avatar } from "../avatar";
import { useNav } from "../navigation";
import { currentUser } from "@/lib/data/user";
import { appConfig } from "@/lib/data/config";
import type { ScreenName } from "../navigation";

type Row = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  hint?: string;
  to?: ScreenName;
  danger?: boolean;
};

export function ProfileScreen() {
  const { push, reset } = useNav();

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
        { icon: Globe, label: "Lang", hint: appConfig.defaultLanguage },
        { icon: CircleHelp, label: "Èd ak sipò", to: "help-center" },
      ],
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-28 pt-2">
        <h1 className="text-2xl font-extrabold tracking-tight">Pwofil</h1>

        {/* Identity card */}
        <div className="mt-5 flex items-center gap-4 rounded-3xl bg-card p-5 ring-1 ring-border">
          <Avatar
            initials={currentUser.initials}
            color={currentUser.avatarColor}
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
        </div>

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
                    onClick={() => row.to && push(row.to)}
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

        <button
          onClick={() => reset("welcome")}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-destructive/8 py-3.5 font-bold text-destructive transition active:scale-[0.98]"
        >
          <LogOut className="size-4" />
          Dekonekte
        </button>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {appConfig.appName} · vèsyon {appConfig.version}
        </p>
      </div>

      <TabBar active="profile" />
    </div>
  );
}
