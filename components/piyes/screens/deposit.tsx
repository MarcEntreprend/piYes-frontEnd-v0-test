//components\piyes\screens\deposit.tsx

"use client";

import {
  Smartphone,
  Landmark,
  CreditCard,
  ChevronRight,
  Info,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { useNav } from "../navigation";
import { linkedAccounts } from "@/lib/data/banks";
import { formatShortHTG } from "@/lib/format";
import { avatarBg } from "../tokens";
import { cn } from "@/lib/utils";

export function DepositScreen() {
  const { push } = useNav();

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Depoze lajan" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm text-muted-foreground">
          Chwazi kote ou vle pran lajan an pou mete nan bous piYès ou.
        </p>

        <h2 className="mt-6 text-sm font-bold text-muted-foreground">
          Kont ou yo
        </h2>
        <div className="mt-3 flex flex-col gap-3">
          {linkedAccounts.map((acc) => {
            const Icon = acc.kind === "moncash" ? Smartphone : Landmark;
            return (
              <button
                key={acc.id}
                onClick={() =>
                  push("send-amount", {
                    contact: {
                      id: acc.id,
                      name: acc.name,
                      tag: acc.masked,
                      phone: "",
                      initials: acc.shortName,
                      avatarColor: acc.logoColor,
                      favorite: false,
                    },
                  })
                }
                className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
              >
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-xl",
                    avatarBg[acc.logoColor] ?? avatarBg.primary,
                  )}
                >
                  <Icon className="size-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold leading-tight">{acc.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {acc.masked}
                    {acc.balanceHTG != null
                      ? ` · ${formatShortHTG(acc.balanceHTG)}`
                      : ""}
                  </p>
                </div>
                <ChevronRight className="size-5 text-muted-foreground" />
              </button>
            );
          })}
        </div>

        <h2 className="mt-6 text-sm font-bold text-muted-foreground">
          Lòt fason
        </h2>
        <button className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]">
          <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-foreground">
            <CreditCard className="size-5" strokeWidth={2.2} />
          </span>
          <div className="flex-1">
            <p className="font-bold leading-tight">Kat kredi / debi</p>
            <p className="text-sm text-muted-foreground">Visa, Mastercard</p>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-primary/6 p-4 text-primary">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p className="text-xs leading-relaxed">
            Depo soti nan MonCash ak bank yo gratis. Lajan an rive nan bous ou
            an kèk segonn.
          </p>
        </div>
      </div>
    </div>
  );
}
