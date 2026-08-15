// components\piyes\transaction-row.tsx

"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  QrCode,
  Landmark,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatHTG, isCredit } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { useNav } from "./navigation";

const methodIcon: Record<string, LucideIcon> = {
  piyes: ArrowUpRight,
  qr: QrCode,
  bank: Landmark,
  moncash: Smartphone,
};

export function txVisual(tx: Transaction) {
  const credit = isCredit(tx.type);
  if (tx.type === "receive")
    return { Icon: ArrowDownLeft, tone: "success" as const, credit };
  if (tx.type === "send" || tx.type === "payment")
    return {
      Icon: methodIcon[tx.method] ?? ArrowUpRight,
      tone: "default" as const,
      credit,
    };
  if (tx.type === "deposit")
    return { Icon: ArrowDownLeft, tone: "success" as const, credit };
  return { Icon: ArrowUpRight, tone: "default" as const, credit };
}

export function TransactionRow({ tx }: { tx: Transaction }) {
  const { push } = useNav();
  const { Icon, tone, credit } = txVisual(tx);

  return (
    <button
      type="button"
      onClick={() => push("transaction", { transactionId: tx.id })}
      className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors duration-150 hover:bg-secondary active:bg-muted"
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          tone === "success"
            ? "bg-success/12 text-success"
            : "bg-secondary text-foreground",
        )}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold leading-tight">
          {tx.title}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {tx.subtitle}
        </span>
      </span>
      <span className="text-right">
        <span
          className={cn(
            "block text-[15px] font-extrabold tabular-nums",
            credit ? "text-success" : "text-foreground",
          )}
        >
          {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
        </span>
        {tx.status !== "completed" ? (
          <span
            className={cn(
              "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold",
              tx.status === "pending"
                ? "bg-accent/12 text-accent"
                : "bg-destructive/12 text-destructive",
            )}
          >
            {tx.status === "pending" ? "An atant" : "Echwe"}
          </span>
        ) : null}
      </span>
    </button>
  );
}
