// components/piyes/screens/deposit-amount.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import {
  Smartphone,
  Landmark,
  Check,
  ArrowDownToLine,
  RefreshCcw,
  AlertTriangle,
  Info,
  MapPin,
  Store,
  Search,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { AmountInput } from "../amount-input";
import { PrimaryButton } from "../primary-button";
import { SecurePinSheet } from "../secure-pin-sheet";
import { OperationResult } from "../operation-result";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { linkedAccounts, withdrawAgents } from "@/lib/data/banks";
import { recordTransaction } from "@/lib/data/transactions";
import { currentUser, updateUserMock } from "@/lib/data/user";
import { appConfig } from "@/lib/data/config";
import { formatShortHTG } from "@/lib/format";
import { cn } from "@/lib/utils";

// ============================================================ CONSTANTS
const MAX_DEPOSIT = 100000;

// Mock MonCash payloads — /transactions/moncash/*
const moncashOrderId = "order_PY_88213";
const moncashTransactionId = "MC.TX.7741029";
const moncashReference = "PY-MC-99120";

export function DepositAmountScreen() {
  const { payload, push, back, reset } = useNav();
  const { showToast } = useToast();
  const account =
    linkedAccounts.find((a) => a.id === payload.accountId) ?? linkedAccounts[0];
  const isMoncash = account.kind === "moncash";

  const [amount, setAmount] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [stage, setStage] = useState<"amount" | "confirm" | "verify" | "done">(
    "amount",
  );
  const [checking, setChecking] = useState(false);
  const [showLimitAlert, setShowLimitAlert] = useState(false);

  // ── Flux Ajan / ATM (port v0 DepositFlow) ──
  const [sourceKind, setSourceKind] = useState<"account" | "agent">("account");
  const [agentQuery, setAgentQuery] = useState("");
  const [agentId, setAgentId] = useState<string | null>(null);
  const selectedAgent =
    withdrawAgents.find((ag) => ag.id === agentId) ?? null;
  const filteredAgents = withdrawAgents.filter((ag) =>
    (ag.name + " " + (ag.kind === "atm" ? "atm" : "ajans"))
      .toLowerCase()
      .includes(agentQuery.trim().toLowerCase()),
  );

  const value = Number(amount || "0");
  const exceedsLimit = value > MAX_DEPOSIT;
  const sourceReady = sourceKind === "account" ? true : !!selectedAgent;
  const canContinue = value > 0 && !exceedsLimit && sourceReady;

  const [failed, setFailed] = useState<string | null>(null);
  const [txId, setTxId] = useState<string | null>(null);
  const checkTimerRef = useRef<number | null>(null)
  useEffect(() => { return () => { if (checkTimerRef.current) clearTimeout(checkTimerRef.current) } }, [])

  // Timer pour effacer l'alerte après 3 secondes
  useEffect(() => {
    if (showLimitAlert) {
      const timer = setTimeout(() => {
        setShowLimitAlert(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showLimitAlert]);

  //  Fonction pour gérer le dépassement de limite
  const handleLimitExceeded = () => {
    setShowLimitAlert(true);
  };

  const completeAgentDeposit = () => {
    if (!selectedAgent) return;
    const tx = recordTransaction({
      id: `live_${Date.now()}`,
      type: "deposit",
      status: "completed",
      amountHTG: value,
      title: selectedAgent.name,
      subtitle: `Depo kach · ${selectedAgent.kind === "atm" ? "ATM" : "Ajan"}`,
      method: "piyes",
      accountId: `agent_${selectedAgent.id}`,
      dateISO: appConfig.todayISO,
      reference: `PY-DP-A${Math.floor(Math.random() * 9000 + 1000)}`,
    });
    updateUserMock({ balanceHTG: currentUser.balanceHTG + value });
    setTxId(tx.id);
    setStage("done");
  };

  const completeDeposit = () => {
    const tx = recordTransaction({
      id: `live_${Date.now()}`,
      type: "deposit",
      status: "completed",
      amountHTG: value,
      title: account.name,
      subtitle: isMoncash ? "Depo MonCash" : "Depo banke",
      method: isMoncash ? "moncash" : "bank",
      accountId: account.id,
      dateISO: appConfig.todayISO,
      reference: isMoncash
        ? moncashReference
        : `PY-DP-${Math.floor(Math.random() * 9000 + 1000)}`,
    });
    updateUserMock({ balanceHTG: currentUser.balanceHTG + value });
    setTxId(tx.id);
    setStage("done");
  };

  const checkStatus = () => {
    setChecking(true);
    checkTimerRef.current = window.setTimeout(() => {
      setChecking(false);
      if (Math.random() < appConfig.mockFailureRates.transfer) {
        setFailed(
          "Paiement MonCash pa konfime (anti-rejeu). Ou pa te kredite — eseye ankò.",
        );
        return;
      }
      completeDeposit();
    }, 900);
  };

  // ============================================================ RESULT (OperationResult partagé)
  if (stage === "done" || failed) {
    return (
      <OperationResult
        status={failed ? "failed" : "success"}
        tone={failed ? undefined : "success"}
        eyebrow={failed ? "Depo echwe" : "Depo siksè!"}
        amount={value}
        amountSign={failed ? "none" : "+"}
        reason={failed ?? undefined}
        recipientName={
          !failed
            ? sourceKind === "agent"
              ? "Depo Ajan / ATM piYès"
              : isMoncash
                ? "Depo MonCash"
                : "Depo banke"
            : undefined
        }
        reference={!failed && !isMoncash ? `PY-DP` : undefined}
        txId={!failed ? (txId ?? undefined) : undefined}
        rows={
          !failed && isMoncash
            ? [
                {
                  label: "Transaction MonCash",
                  value: moncashTransactionId,
                  mono: true,
                },
                { label: "Referans", value: moncashReference, mono: true },
                {
                  label: "Nouvo balans",
                  value: formatShortHTG(currentUser.balanceHTG),
                },
              ]
            : !failed
              ? [
                  {
                    label: "Nouvo balans",
                    value: formatShortHTG(currentUser.balanceHTG),
                  },
                ]
              : undefined
        }
        onTimeout={() => reset("home")}
        onDone={() => (failed ? back() : reset("home"))}
        doneLabel={failed ? "Retounen" : "Fini"}
        onViewReceipt={
          !failed && txId
            ? () => push("receipt", { transactionId: txId! })
            : undefined
        }
        onRetry={failed ? () => setFailed(null) : undefined}
        secondaryAction={
          failed
            ? {
                label: "Retounen nan depo",
                onClick: () => {
                  setFailed(null);
                  setStage("amount");
                },
              }
            : undefined
        }
      />
    );
  }

  // ============================================================ MONCASH CONFIRM
  if (stage === "confirm") {
    return (
      <div className="flex h-full min-h-0 flex-col bg-muted/40">
        <StatusBar dark />
        <ScreenHeader
          title="Konfime depo MonCash"
          onBack={() => setStage("amount")}
        />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-4 pt-2">
            <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b border-dashed border-border pb-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                  <Smartphone className="size-6" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="font-extrabold leading-tight">{account.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {account.masked}
                  </p>
                </div>
              </div>
              <div className="pt-4">
                <Row
                  label="Montan"
                  value={`${new Intl.NumberFormat("fr-FR").format(value)} HTG`}
                />
                <Row label="orderId" value={moncashOrderId} mono />
                <Row label="transactionId" value={moncashTransactionId} mono />
              </div>
              <p className="mt-4 rounded-2xl bg-primary/6 p-3 text-xs leading-relaxed font-medium text-primary">
                N ap debi kont prefonde MonCash la epi kredi kont ledger ou —
                pwoteksyon anti-reje aktif.
              </p>
            </div>

            <div className="space-y-3">
              <PrimaryButton onClick={() => setStage("verify")}>
                <Check className="size-5" strokeWidth={2.5} />
                Konfime depo a
              </PrimaryButton>
              <button
                type="button"
                onClick={() => setStage("amount")}
                className="w-full py-2 text-center text-sm font-semibold text-muted-foreground hover:underline"
              >
                Anile
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================ MONCASH VERIFY
  if (stage === "verify") {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader
          title="Verifye estati a"
          onBack={() => setStage("confirm")}
        />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center pt-12 text-center">
            <span
              className={cn(
                "flex size-16 items-center justify-center rounded-full",
                checking
                  ? "bg-secondary text-primary"
                  : "bg-primary/10 text-primary",
              )}
            >
              {checking ? (
                <RefreshCcw className="size-7 animate-spin" />
              ) : (
                <Smartphone className="size-7" strokeWidth={2} />
              )}
            </span>
            <p className="mt-4 max-w-60 text-sm text-muted-foreground">
              N ap tcheke payment lan sou MonCash (order-payment ·
              transfer-status)…
            </p>
            <div className="pt-8 w-full">
              <PrimaryButton disabled={checking} onClick={checkStatus}>
                {checking ? "N ap tcheke…" : "Tcheke estati kounye a"}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================ AMOUNT ENTRY
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Depozye konbyen?" onBack={back} />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Source type — Kont liye oswa Ajan/ATM (port v0 DepositFlow) */}
          <section>
            <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
              <button
                type="button"
                onClick={() => setSourceKind("account")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95",
                  sourceKind === "account"
                    ? "bg-card text-primary shadow-sm ring-1 ring-primary/20"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <Landmark className="size-3.5" />
                Kont liye
              </button>
              <button
                type="button"
                onClick={() => setSourceKind("agent")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95",
                  sourceKind === "agent"
                    ? "bg-card text-primary shadow-sm ring-1 ring-primary/20"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <Store className="size-3.5" />
                Ajan / ATM
              </button>
            </div>

            {sourceKind === "account" ? (
              <>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Soti nan
                </p>
                <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
                  <span
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-xl",
                      isMoncash
                        ? "bg-accent/15 text-accent"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    {isMoncash ? (
                      <Smartphone className="size-5" strokeWidth={2.2} />
                    ) : (
                      <Landmark className="size-5" strokeWidth={2.2} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold leading-tight">
                      {account.name}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {account.masked}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-success/12 px-2.5 py-1 text-xs font-semibold text-success">
                    {isMoncash ? "MonCash" : "Bank"}
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Depo kach — chwazi yon pwen piYès
                </p>
                {selectedAgent ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4">
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-xl",
                        selectedAgent.kind === "atm"
                          ? "bg-primary/10 text-primary"
                          : "bg-accent/15 text-accent",
                      )}
                    >
                      {selectedAgent.kind === "atm" ? (
                        <Landmark className="size-5" strokeWidth={2.2} />
                      ) : (
                        <Store className="size-5" strokeWidth={2.2} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold leading-tight">
                        {selectedAgent.name}
                      </p>
                      <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3 shrink-0" /> {selectedAgent.distanceKm} km ·{" "}
                        <span
                          className={
                            selectedAgent.open ? "text-success" : "text-destructive"
                          }
                        >
                          {selectedAgent.open ? "Louvri" : "Fèmen"}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAgentId(null)}
                      className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold transition active:scale-95"
                    >
                      Chanje
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-border/70 bg-card shadow-sm">
                    <label className="flex items-center gap-2.5 border-b border-border px-4 py-3">
                      <Search className="size-4.5 shrink-0 text-muted-foreground" />
                      <input
                        value={agentQuery}
                        onChange={(e) => setAgentQuery(e.target.value)}
                        placeholder="Chèche ajan oswa ATM…"
                        className="h-9 w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
                      />
                    </label>
                    <div className="max-h-56 divide-y divide-border overflow-y-auto">
                      {filteredAgents.map((ag) => (
                        <button
                          key={ag.id}
                          type="button"
                          disabled={!ag.open}
                          onClick={() => setAgentId(ag.id)}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-secondary disabled:opacity-40"
                        >
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-xl",
                              ag.kind === "atm"
                                ? "bg-primary/10 text-primary"
                                : "bg-accent/15 text-accent",
                            )}
                          >
                            {ag.kind === "atm" ? (
                              <Landmark className="size-4" strokeWidth={2.2} />
                            ) : (
                              <Store className="size-4" strokeWidth={2.2} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold leading-tight">
                              {ag.name}
                            </p>
                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="size-3 shrink-0" /> {ag.distanceKm} km ·{" "}
                              <span className={ag.open ? "text-success" : "text-destructive"}>
                                {ag.open ? "Louvri" : "Fèmen"}
                              </span>
                            </p>
                          </div>
                        </button>
                      ))}
                      {filteredAgents.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted-foreground">
                          Pa gen rezilta.
                        </p>
                      ) : null}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Amount */}
          <section className="rounded-3xl bg-secondary/60 px-4 py-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Konbyen?
              </p>
              <div className="mt-2">
                <AmountInput
                  value={amount}
                  onChange={setAmount}
                  quickAmounts={appConfig.quickAmounts}
                  onQuickAmount={(q) => setAmount(String(q))}
                  maxValue={MAX_DEPOSIT}
                  onLimitExceeded={handleLimitExceeded}
                />
              </div>

              {/* Espace réservé pour l'alerte (invisible par défaut) */}
              <div className="mt-3 h-8">
                {showLimitAlert ? (
                  <div className="animate-pulse rounded-xl bg-destructive/15 px-4 py-2 text-sm font-bold text-destructive transition-all">
                    Limit depo: {formatShortHTG(MAX_DEPOSIT)}
                  </div>
                ) : (
                  <div className="invisible rounded-xl px-4 py-2 text-sm font-bold">
                    Limit depo: {formatShortHTG(MAX_DEPOSIT)}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Sticky action */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md space-y-2">
          {exceedsLimit && (
            <p className="text-center text-sm font-bold text-destructive">
              Montan depase limit {formatShortHTG(MAX_DEPOSIT)}
            </p>
          )}
          <PrimaryButton
            disabled={!canContinue}
            onClick={() => setShowPin(true)}
          >
            Depoze {value > 0 ? formatShortHTG(value) : ""}
          </PrimaryButton>
        </div>
      </div>

      {/* PIN confirmation sheet */}
      {showPin ? (
        <SecurePinSheet
          sub={`Pou konfime depozit ${formatShortHTG(value)}`}
          onSuccess={() => {
            setShowPin(false);
            if (sourceKind === "agent") {
              completeAgentDeposit();
            } else if (isMoncash) {
              setStage("confirm");
            } else {
              updateUserMock({ balanceHTG: currentUser.balanceHTG + value });
              completeDeposit();
            }
          }}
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
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-right text-sm font-semibold",
          mono && "font-mono text-xs",
        )}
      >
        {value}
      </span>
    </div>
  );
}
