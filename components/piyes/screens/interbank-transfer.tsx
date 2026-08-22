"use client";

import { useState } from "react";
import {
  ArrowRightLeft,
  Check,
  Landmark,
  Wallet,
  RefreshCcw,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Keypad } from "../keypad";
import { PrimaryButton } from "../primary-button";
import { SecurePinSheet } from "../secure-pin-sheet";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { bankOptions, linkedAccounts } from "@/lib/data/banks";
import { currentUser, updateUserMock } from "@/lib/data/user";
import { calculateFees } from "@/lib/data/finance";
import { formatShortHTG } from "@/lib/format";
import { avatarBg } from "../tokens";
import { cn } from "@/lib/utils";

type Source =
  | { kind: "wallet"; id: "wallet"; name: string; sub: string }
  | { kind: "bank"; id: string; name: string; sub: string };

const sources: Source[] = [
  {
    kind: "wallet",
    id: "wallet",
    name: "Bous piYès",
    sub: formatShortHTG(currentUser.balanceHTG),
  },
  ...linkedAccounts
    .filter((a) => a.kind === "bank")
    .map(
      (a): Source => ({
        kind: "bank",
        id: a.id,
        name: a.name,
        sub: a.balanceHTG != null ? formatShortHTG(a.balanceHTG) : a.masked,
      }),
    ),
];

export function InterbankTransferScreen() {
  const { push, back } = useNav();
  const { showToast } = useToast();

  const [sourceId, setSourceId] = useState("wallet");
  const [destId, setDestId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"form" | "review">("form");
  const [showPin, setShowPin] = useState(false);
  const [processing, setProcessing] = useState(false);

  const source = sources.find((s) => s.id === sourceId) ?? sources[0];
  const dest = bankOptions.find((b) => b.id === destId);
  const value = Number(amount || "0");

  // Frais 0,5 % uniquement sur sortie du bous piYès (règle v0).
  const { fee } =
    source.kind === "wallet"
      ? calculateFees("interbank-out", value)
      : { fee: 0 };
  const total = value + fee;
  const insufficient =
    source.kind === "wallet" && total > currentUser.balanceHTG;
  const sameAccount = source.kind === "bank" && source.id === destId;
  const canReview =
    !!dest && value > 0 && !insufficient && !sameAccount && step === "form";

  const swap = () => {
    if (source.kind === "bank" && destId) {
      const newSourceId = destId;
      setDestId(source.id);
      setSourceId(newSourceId);
    } else if (destId) {
      setSourceId(destId);
      setDestId(null);
    }
  };

  const processTransfer = () => {
    setShowPin(false);
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      const failed = Math.random() < 0.07;
      if (failed) {
        push("send-success", {
          outcome: "failed",
          amount: value,
          reason: "Bank destinasyon an reponn yon erè. Ou pa te debite.",
          txId: `IB-${Date.now().toString(36).toUpperCase()}`,
          note: note || "Vireman bankè",
        });
        return;
      }
      if (source.kind === "wallet") {
        updateUserMock({ balanceHTG: currentUser.balanceHTG - total });
      }
      push("send-success", {
        outcome: "success",
        amount: value,
        note: note || "Vireman bankè",
        authCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      });
    }, 1000);
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Vireman bankè"
        subtitle="Antre kont piYès ou ak yon bank"
        onBack={step === "review" ? () => setStep("form") : undefined}
      />

      {step === "form" ? (
        <div className="no-scrollbar min-h-0 flex flex-1 flex-col overflow-y-auto px-6 pb-4">
          {/* Source */}
          <p className="text-sm font-semibold text-muted-foreground">
            Soti nan
          </p>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {sources.map((s) => {
              const on = sourceId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSourceId(s.id)}
                  className={cn(
                    "flex shrink-0 flex-col items-start gap-0.5 rounded-2xl border-2 p-3 text-left transition-all active:scale-95",
                    on
                      ? "border-primary bg-primary/6"
                      : "border-transparent bg-secondary",
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[13px] font-bold leading-tight">
                    {s.kind === "wallet" ? (
                      <Wallet className="size-3.5" />
                    ) : (
                      <Landmark className="size-3.5" />
                    )}
                    {s.name}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {s.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Swap */}
          <div className="my-3 flex justify-center">
            <button
              type="button"
              onClick={swap}
              aria-label="Envèrs"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary transition-transform active:rotate-180 active:scale-90"
            >
              <RefreshCcw className="size-4.5" strokeWidth={2.2} />
            </button>
          </div>

          {/* Destination — chips horizontales (gain de place, cohérent avec Soti nan) */}
          <p className="mt-4 text-sm font-semibold text-muted-foreground">
            Vini nan
          </p>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {bankOptions.map((b) => {
              const on = destId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setDestId(b.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full border-2 py-2 pl-2 pr-4 transition-all active:scale-95",
                    on
                      ? "border-primary bg-primary/6"
                      : "border-transparent bg-secondary",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-[10px] font-extrabold",
                      avatarBg[b.logoColor] ?? avatarBg.primary,
                    )}
                  >
                    {b.shortName}
                  </span>
                  <span className="text-[13px] font-bold">{b.name}</span>
                  {on ? (
                    <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {dest ? (
            <label className="mt-3 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nòt (opsyonèl)"
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
              />
            </label>
          ) : null}

          {/* Amount */}
          <div className="flex flex-1 flex-col items-center justify-center py-3">
            <p
              className={cn(
                "text-4xl font-extrabold tabular-nums transition-colors",
                value === 0
                  ? "text-muted-foreground/40"
                  : insufficient
                    ? "text-destructive"
                    : "text-foreground",
              )}
            >
              {value === 0 ? "0" : new Intl.NumberFormat("fr-FR").format(value)}
              <span className="ml-2 text-xl font-bold text-muted-foreground">
                HTG
              </span>
            </p>
            {insufficient ? (
              <p className="mt-2 text-sm font-semibold text-destructive">
                Balans sours la pa sifi (
                {source.kind === "wallet"
                  ? formatShortHTG(currentUser.balanceHTG)
                  : ""}
                )
              </p>
            ) : null}
            {sameAccount ? (
              <p className="mt-2 text-sm font-semibold text-destructive">
                Sous ak destinasyon pa ka menm.
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {[5000, 10000, 25000, 50000].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAmount(String(q))}
                  className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-muted active:scale-95"
                >
                  {new Intl.NumberFormat("fr-FR").format(q)}
                </button>
              ))}
            </div>

            {value > 0 && source.kind === "wallet" ? (
              <p className="mt-3 text-xs font-semibold text-muted-foreground">
                + Frè 0,5 % : {formatShortHTG(fee)} · Total{" "}
                {formatShortHTG(total)}
              </p>
            ) : null}
          </div>

          <div className="pb-4">
            <Keypad
              size="sm"
              className="mb-2"
              onKey={(d) =>
                setAmount((a) => (a.length < 8 ? (a === "0" ? d : a + d) : a))
              }
              onDelete={() => setAmount((a) => a.slice(0, -1))}
            />
            <PrimaryButton
              disabled={!canReview}
              onClick={() => setStep("review")}
            >
              <ArrowRightLeft className="size-5" strokeWidth={2.2} />
              Revize
            </PrimaryButton>
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------- Review */
        <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-6 pb-8">
          <div className="mt-2 rounded-3xl bg-card p-5 ring-1 ring-border">
            <div className="flex items-center justify-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary">
                {source.kind === "wallet" ? (
                  <Wallet className="size-5 text-primary" strokeWidth={2.2} />
                ) : (
                  <Landmark
                    className="size-5 text-foreground"
                    strokeWidth={2.2}
                  />
                )}
              </span>
              <ArrowRightLeft className="size-4 text-muted-foreground" />
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-xs font-extrabold">
                {dest?.shortName}
              </span>
            </div>
            <p className="mt-4 text-center text-3xl font-extrabold tabular-nums">
              {new Intl.NumberFormat("fr-FR").format(value)} HTG
            </p>
          </div>

          <div className="mt-4 divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <Row label="Sous" value={source.name} />
            <Row label="Destinasyon" value={dest?.name ?? "—"} />
            {note ? <Row label="Nòt" value={note} /> : null}
            <Row label="Frè" value={fee === 0 ? "Zew" : formatShortHTG(fee)} />
            <Row label="Total debite" value={formatShortHTG(total)} bold />
          </div>

          <p className="mt-3 rounded-2xl bg-primary/6 p-3.5 text-xs leading-relaxed font-medium text-primary">
            Vireman antre bank yo ka pran 1–2 jou ouvri. Ou pral wè yon
            tranzaksyon PENDING jiskaske li konfime.
          </p>

          <div className="mt-auto pt-4">
            <PrimaryButton
              disabled={processing}
              onClick={() => {
                if (source.kind === "wallet") setShowPin(true);
                else processTransfer();
              }}
            >
              {processing ? "N ap voye…" : `Konfime ${formatShortHTG(value)}`}
            </PrimaryButton>
          </div>
        </div>
      )}

      {showPin ? (
        <SecurePinSheet
          sub={`Vireman ${formatShortHTG(value)} soti nan bous ou`}
          onSuccess={processTransfer}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, "error")}
        />
      ) : null}
    </div>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span
        className={cn(
          "truncate text-right text-[15px] font-semibold",
          bold && "text-primary",
        )}
      >
        {value}
      </span>
    </div>
  );
}
