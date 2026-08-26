// components/piyes/screens/services.tsx

"use client";

import {
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  ArrowUpFromLine,
  Smartphone,
  ArrowLeftRight,
  Globe,
  ArrowDownToLine,
  CalendarClock,
  TicketPercent,
  QrCode,
  Users,
  BarChart3,
  Link2,
  Calculator,
  CreditCard, // ✅ Ajout de l'icône CreditCard
} from "lucide-react";
import { useState } from "react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { useNav, type ScreenName } from "../navigation";
import { PasteLinkSheet } from "../paste-link-sheet";

type Action = {
  id: string;
  label: string;
  hint: string;
  icon: typeof ArrowUpRight;
  screen: ScreenName;
};

type HubItem = Action | (Action & { onPaste: () => void });

// Hub actions — every piYès flow reachable from one place, like KeysManagement.
const actions: Action[] = [
  // 🔥 Quotidien (plusieurs fois par jour)
  {
    id: "send",
    label: "Voye lajan",
    hint: "Kontak oswa tag",
    icon: ArrowUpRight,
    screen: "send",
  },
  // ❌ SUPPRIMÉ : receive (Resevwa) — déjà géré dans home
  {
    id: "scan",
    label: "Peye QR",
    hint: "Eskane yon kòd",
    icon: QrCode,
    screen: "scan",
  },
  {
    id: "withdraw",
    label: "Retire",
    hint: "Bank oswa MonCash",
    icon: ArrowUpFromLine,
    screen: "withdraw",
  },

  // 📱 Hebdomadaire (1-3× par semaine)
  {
    id: "recharge",
    label: "Rechaj",
    hint: "Minit telefòn",
    icon: Smartphone,
    screen: "mobile-recharge",
  },
  {
    id: "request",
    label: "Mande lajan",
    hint: "Yon kontak peye w",
    icon: ArrowDownToLine,
    screen: "request-payment",
  },
  {
    id: "intl",
    label: "Entènasyonal",
    hint: "Aletranje",
    icon: Globe,
    screen: "international-transfer",
  },

  // 🏦 Mensuel (quelques fois par mois)
  {
    id: "bank",
    label: "Antre bank",
    hint: "Vireman bankè",
    icon: ArrowLeftRight,
    screen: "interbank-transfer",
  },
  {
    id: "deposit",
    label: "Depoze",
    hint: "Mete lajan",
    icon: Plus,
    screen: "deposit",
  },
  {
    id: "cards", // ✅ NOUVEAU : Kat mwen
    label: "Kat mwen",
    hint: "Kat vityèl ak fizik",
    icon: CreditCard,
    screen: "cards-hub",
  },
  {
    id: "tools",
    label: "Zouti finansye",
    hint: "Kalkilatris, konvètisè",
    icon: Calculator,
    screen: "financial-tools",
  },
  {
    id: "plan",
    label: "Planifye",
    hint: "Peman pwograme",
    icon: CalendarClock,
    screen: "scheduled-payments",
  },

  // 👤 Occasionnel (quand besoin)
  {
    id: "promo",
    label: "Pwomosyon",
    hint: "Ofr ak bonis",
    icon: TicketPercent,
    screen: "promotions",
  },
  {
    id: "contacts",
    label: "Kontak",
    hint: "Jere kontak ou",
    icon: Users,
    screen: "contacts",
  },
  {
    id: "report",
    label: "Rapò",
    hint: "Statistik mwa a",
    icon: BarChart3,
    screen: "report",
  },
];

export function ServicesMarketScreen() {
  const { push } = useNav();
  const [showPaste, setShowPaste] = useState(false);

  const actionsWithPaste: HubItem[] = [
    ...actions,
    {
      id: "paste",
      label: "Lyen peman",
      hint: "Kole yon lyen",
      icon: Link2,
      screen: "send" as ScreenName,
      onPaste: () => setShowPaste(true),
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Sèvis ak peman"
        subtitle="Tout sa piYès ka fè pou ou"
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-8">
        <div className="mt-2 grid grid-cols-3 gap-y-4 gap-x-2">
          {actionsWithPaste.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => ("onPaste" in a ? a.onPaste() : push(a.screen))}
                className="flex flex-col items-center gap-2 py-2 transition-all active:scale-95"
              >
                <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors hover:bg-primary/10">
                  <Icon className="size-6" strokeWidth={2.2} />
                </span>
                <span className="text-center text-xs font-bold leading-tight">
                  {a.label}
                </span>
                <span className="text-center text-[10px] leading-tight text-muted-foreground">
                  {a.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {showPaste ? (
        <PasteLinkSheet onClose={() => setShowPaste(false)} />
      ) : null}
    </div>
  );
}
