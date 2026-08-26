// components/piyes/screens/deposit.tsx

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
  const { push, back } = useNav();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Depoze lajan" onBack={back} />

      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Description */}
          <p className="text-sm text-muted-foreground">
            Chwazi kote ou vle pran lajan an pou mete nan bous piYès ou.
          </p>

          {/* Comptes liés */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Kont ou yo
            </p>
            <div className="space-y-2">
              {linkedAccounts.map((acc) => {
                const Icon = acc.kind === "moncash" ? Smartphone : Landmark;
                return (
                  <button
                    key={acc.id}
                    onClick={() =>
                      push("deposit-amount", { accountId: acc.id })
                    }
                    className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition-colors hover:bg-secondary active:scale-[0.98]"
                  >
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-xl",
                        avatarBg[acc.logoColor] ?? avatarBg.primary,
                      )}
                    >
                      <Icon className="size-5" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold leading-tight">
                        {acc.name}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {acc.masked}
                        {acc.balanceHTG != null
                          ? ` · ${formatShortHTG(acc.balanceHTG)}`
                          : ""}
                      </p>
                    </div>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Autres méthodes */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Lòt fason
            </p>
            <button className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition-colors hover:bg-secondary active:scale-[0.98]">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                <CreditCard className="size-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold leading-tight">
                  Kat kredi / debi
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  Visa, Mastercard
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>
          </section>

          {/* Info note */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/6 p-4 text-primary">
            <Info className="mt-0.5 size-4 shrink-0" />
            <p className="text-xs leading-relaxed">
              Depo soti nan MonCash ak bank yo gratis. Lajan an rive nan bous ou
              an kèk segonn.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
