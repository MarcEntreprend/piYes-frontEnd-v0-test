// components/piyes/screens/request-payment.tsx

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  Copy,
  Check,
  Users,
  CalendarClock,
  Send as SendIcon,
  RefreshCcw,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Avatar } from "../avatar";
import { AmountInput } from "../amount-input";
import { PrimaryButton } from "../primary-button";
import { useNav } from "../navigation";
import { copyText } from "@/lib/clipboard";
import { useToast } from "../toast";
import { contacts } from "@/lib/data/contacts";
import { appConfig } from "@/lib/data/config";
import { currentUser, updateUserMock } from "@/lib/data/user";
import { recordTransaction } from "@/lib/data/transactions";
import { formatShortHTG } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Contact } from "@/lib/types";

const TTL_SECONDS = 120;

export function RequestPaymentScreen() {
  const { payload, push, back } = useNav();
  const { showToast } = useToast();
  const [payer, setPayer] = useState<Contact | null>(null);
  const [amount, setAmount] = useState(
    payload.amount && payload.amount > 0 ? String(payload.amount) : "",
  );
  const [created, setCreated] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TTL_SECONDS);
  const [copied, setCopied] = useState(false);
  const paidTimer = useRef<number | null>(null);
  const [myRequests, setMyRequests] = useState<
    {
      id: string;
      amountHTG: number;
      payerLabel: string;
      status: "waiting" | "paid" | "expired";
    }[]
  >([]);

  const value = Number(amount || "0");
  const [paidBy, setPaidBy] = useState<string | null>(null);
  const [paidTxId, setPaidTxId] = useState<string | null>(null);
  const link = useMemo(
    () =>
      `https://piyes.ht/pay?to=${currentUser.tag}&type=tag${value > 0 ? `&amount=${value}` : ""}${payer ? `&payer=${encodeURIComponent(payer.name)}` : ""}&expiry=${new Date(Date.now() + TTL_SECONDS * 1000).toISOString()}`,
    [value, payer],
  );

  // Countdown + détection simulée du paiement entrant
  useEffect(() => {
    if (!created) return;
    const i = setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000,
    );
    const delay = 10_000 + Math.random() * 8000;
    paidTimer.current = window.setTimeout(() => {
      updateUserMock({ balanceHTG: currentUser.balanceHTG + value });
      const tx = recordTransaction({
        id: `live_${Date.now()}`,
        type: "receive",
        status: "completed",
        amountHTG: value,
        title: payer?.name ?? "Yon itilizatè piYès",
        subtitle: "Demann peman peye",
        method: "piyes",
        dateISO: appConfig.todayISO,
        reference: `PY-RQ-${Math.floor(Math.random() * 9000 + 1000)}`,
      });
      setPaidTxId(tx.id);
      setMyRequests((rs) =>
        rs.map((r) =>
          r.status === "waiting" ? { ...r, status: "paid" as const } : r,
        ),
      );
      setPaidBy(payer?.name ?? "Yon itilizatè piYès");
    }, delay);
    return () => {
      clearInterval(i);
      if (paidTimer.current) clearTimeout(paidTimer.current);
    };
  }, [created]);

  const expired = created && secondsLeft <= 0 && !paidBy;
  const progress = (secondsLeft / TTL_SECONDS) * 100;

  const expireMarked = useRef(false);
  useEffect(() => {
    if (!expired || expireMarked.current) return;
    expireMarked.current = true;
    setMyRequests((rs) =>
      rs.map((r) =>
        r.status === "waiting" ? { ...r, status: "expired" as const } : r,
      ),
    );
  }, [expired]);

  const shareLink = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Peye m sou piYès", url: link });
        return;
      }
      throw new Error("no-share");
    } catch {
      const ok = await copyText(link);
      showToast(
        ok ? "Lyen an kopye!" : "Kopi pa reyisi.",
        ok ? "success" : "error",
      );
    }
  };

  const copyLink = async () => {
    const ok = await copyText(link);
    setCopied(ok);
    setTimeout(() => setCopied(false), 1600);
  };

  const regenerate = () => {
    setSecondsLeft(TTL_SECONDS);
    showToast("Nouvo demann kreye — kod la valab 2 minit.", "info");
  };

  // ============================================================ PAID VIEW
  if (paidBy) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-success text-success-foreground">
        <StatusBar dark />
        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center pt-12 text-center">
            <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
              <span className="flex size-16 items-center justify-center rounded-full bg-white text-success">
                <Check className="size-9" strokeWidth={3} />
              </span>
            </span>
            <p className="mt-8 text-sm font-medium text-white/80">
              Peman an resevwa!
            </p>
            <p className="mt-2 text-4xl font-extrabold tabular-nums">
              {formatShortHTG(value)}
            </p>
            <div className="mt-8 flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5">
              <span className="flex size-9 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
                {paidBy.slice(0, 2).toUpperCase()}
              </span>
              <p className="text-left text-sm font-semibold">{paidBy}</p>
            </div>
            <p className="mt-5 text-xs text-success-foreground/70">
              Nouvo balans : {formatShortHTG(currentUser.balanceHTG)}
            </p>
          </div>
        </div>
        <div className="shrink-0 border-t border-white/10 bg-success/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md space-y-3">
            <PrimaryButton
              variant="onPrimary"
              className="bg-white text-success"
              onClick={() => push("receipt", { transactionId: paidTxId ?? "" })}
            >
              Wè resi a
            </PrimaryButton>
            <PrimaryButton
              variant="onPrimary"
              className="bg-white/15 text-white! ring-1 ring-white/25"
              onClick={() => push("home")}
            >
              Fini
            </PrimaryButton>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================ WAITING VIEW
  if (created) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader
          title="Demann lan aktif"
          onBack={() => setCreated(false)}
        />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-4 pt-2">
            <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm">
              {/* Expiration */}
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {expired ? "Ekspire" : "Ekspire nan"}
                </span>
                {!expired && (
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-sm font-extrabold tabular-nums",
                      secondsLeft < 30
                        ? "bg-destructive/12 text-destructive"
                        : "bg-secondary text-foreground",
                    )}
                  >
                    {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:
                    {String(secondsLeft % 60).padStart(2, "0")}
                  </span>
                )}
              </div>
              {/* Progress bar */}
              <div className="mx-auto mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-input">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-1000 ease-linear",
                    secondsLeft < 30 ? "bg-destructive" : "bg-primary",
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* QR */}
              <div className="relative mx-auto mt-5 w-fit">
                <div
                  className={cn(
                    "rounded-2xl bg-white p-3",
                    expired && "blur-[6px]",
                  )}
                >
                  <QRCodeSVG
                    value={link}
                    size={168}
                    fgColor="#1e2430"
                    level="M"
                  />
                </div>
                {expired && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-bold text-destructive">
                      Demann an ekspire
                    </p>
                    <button
                      type="button"
                      onClick={regenerate}
                      className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-lg"
                    >
                      <RefreshCcw className="size-3.5" /> Rejenerere
                    </button>
                  </div>
                )}
              </div>

              <p className="mt-4 font-mono text-sm font-bold text-primary">
                {currentUser.tag}
              </p>
              <p className="text-2xl font-extrabold tabular-nums">
                {formatShortHTG(value)}
              </p>

              {/* Waiting indicator */}
              {!expired && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
                  <span className="flex gap-1">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="size-1.5 animate-bounce rounded-full bg-primary/60"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </span>
                  N ap tann {payer ? `${payer.name} peye` : "youn peye"}…
                </div>
              )}
            </div>

            {/* Link + partage */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm transition hover:bg-secondary active:scale-[0.98]"
              >
                <span className="truncate font-mono text-xs">{link}</span>
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold",
                    copied
                      ? "bg-success/15 text-success"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {copied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  {copied ? "Kopye!" : "Kopye"}
                </span>
              </button>
              <button
                type="button"
                onClick={shareLink}
                aria-label="Pataje lyen an"
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-90"
              >
                <SendIcon className="size-5" strokeWidth={2.2} />
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  push("send-amount", {
                    amount: value,
                    contact: payer ?? undefined,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card py-3.5 text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.98]"
              >
                <SendIcon className="size-4" /> Voye montan sa a pito
              </button>
              <button
                type="button"
                onClick={() =>
                  push("scheduler-create", {
                    title: payer ? `Demann ${payer.name}` : "Demann peman",
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card py-3.5 text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.98]"
              >
                <CalendarClock className="size-4" /> Planifye peman an
              </button>
              <button
                type="button"
                onClick={() => {
                  setMyRequests((rs) =>
                    rs.map((r) =>
                      r.status === "waiting"
                        ? { ...r, status: "expired" as const }
                        : r,
                    ),
                  );
                  push("home");
                }}
                className="w-full py-2 text-center text-sm font-semibold text-destructive hover:underline"
              >
                Anile demann lan
              </button>
            </div>

            {/* Mes demann yo */}
            {myRequests.length > 0 && (
              <div>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Demann mwen yo
                </p>
                <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
                  {myRequests.map((r, i) => (
                    <div
                      key={r.id}
                      className={cn(
                        "flex items-center justify-between gap-3 px-4 py-3",
                        i > 0 && "border-t border-border/70",
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {r.payerLabel}
                      </span>
                      <span className="text-sm font-bold tabular-nums">
                        {formatShortHTG(r.amountHTG)}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          r.status === "paid"
                            ? "bg-success/12 text-success"
                            : r.status === "expired"
                              ? "bg-destructive/12 text-destructive"
                              : "bg-accent/12 text-accent",
                        )}
                      >
                        {r.status === "paid"
                          ? "Peye"
                          : r.status === "expired"
                            ? "Ekspire"
                            : "An atant"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================ CREATE VIEW
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Mande lajan"
        subtitle="Jenere yon QR oswa yon lyen peman"
        onBack={back}
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Payer selection */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Kibò moun? (opsyonèl)
            </p>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setPayer(null)}
                className={cn(
                  "flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border-2 p-3 transition-all active:scale-95",
                  payer === null
                    ? "border-primary bg-primary/6"
                    : "border-border/70 bg-card",
                )}
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Users className="size-5" strokeWidth={2.2} />
                </span>
                <span className="w-16 truncate text-center text-xs font-semibold">
                  Nenpòt moun
                </span>
              </button>
              {contacts.slice(0, 6).map((c) => {
                const on = payer?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPayer(c)}
                    className={cn(
                      "flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border-2 p-3 transition-all active:scale-95",
                      on
                        ? "border-primary bg-primary/6"
                        : "border-border/70 bg-card",
                    )}
                  >
                    <Avatar
                      initials={c.initials}
                      color={c.avatarColor}
                      src={c.avatarUrl}
                      size="md"
                    />
                    <span className="w-16 truncate text-center text-xs font-semibold">
                      {c.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Amount avec AmountInput */}
          <section className="rounded-3xl bg-secondary/60 px-4 py-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Konbyen?
              </p>
              <div className="mt-2">
                <AmountInput
                  value={amount}
                  onChange={setAmount}
                  quickAmounts={[]}
                  onQuickAmount={(q) => setAmount(String(q))}
                />
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {[500, 1000, 2500, 5000].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setAmount(String(q))}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95",
                      Number(amount) === q
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card text-foreground shadow-sm ring-1 ring-border/70 hover:bg-muted",
                    )}
                  >
                    {new Intl.NumberFormat("fr-FR").format(q)}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <PrimaryButton
            disabled={value <= 0}
            onClick={() => {
              setCreated(true);
              setMyRequests((rs) => [
                {
                  id: `rq_${Date.now()}`,
                  amountHTG: value,
                  payerLabel: payer?.name ?? "Nenpòt itilizatè",
                  status: "waiting" as const,
                },
                ...rs,
              ]);
            }}
          >
            <ArrowDownToLine className="size-5" strokeWidth={2.2} />
            Kreye demann lan
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
