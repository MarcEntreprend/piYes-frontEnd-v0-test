"use client";

import { useState } from "react";
import {
  CalendarClock,
  Check,
  AtSign,
  Copy,
  QrCode,
  CalendarDays,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Field } from "../field";
import { Keypad } from "../keypad";
import { PrimaryButton } from "../primary-button";
import { useNav } from "../navigation";
import { useToast } from "../toast";
import { copyText } from "@/lib/clipboard";
import { addScheduledPayment, scheduledPayments } from "@/lib/data/scheduler";
import { formatShortHTG } from "@/lib/format";
import type { ScheduledPaymentView } from "@/lib/types";
import { cn } from "@/lib/utils";

const frequencies = [
  { id: "once", label: "Yon fwa" },
  { id: "weekly", label: "Chak semèn" },
  { id: "monthly", label: "Chak mwa" },
] as const;

const dayOptions = [1, 2, 3, 5, 7];
const channelLabel = {
  push: "Notifikasyon",
  email: "Imèl",
  sms: "SMS",
} as const;

export function SchedulerCreateScreen() {
  const { back, push, payload } = useNav();
  const { showToast } = useToast();
  const [title, setTitle] = useState(payload.title ?? "");
  const [counterparty, setCounterparty] = useState("@");
  const [frequency, setFrequency] =
    useState<(typeof frequencies)[number]["id"]>("monthly");
  const [type, setType] = useState<"outgoing" | "incoming">("outgoing");
  const [dueDate, setDueDate] = useState("");
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState<number[]>([2]);
  const [channel, setChannel] = useState<"push" | "email" | "sms">("push");
  const [created, setCreated] = useState<ScheduledPaymentView | null>(null);
  const [copied, setCopied] = useState(false);

  const value = Number(amount || "0");
  // POST /scheduler/create — date obligatoire, au moins aujourd'hui.
  const todayISO = new Date().toISOString().slice(0, 10);
  const canCreate =
    title.trim().length > 0 &&
    counterparty.length > 1 &&
    value > 0 &&
    dueDate !== "";

  const shareUrl = created
    ? `https://piyes.ht/schedule?token=tok_${created.id}`
    : "";

  const create = () => {
    const payment: ScheduledPaymentView = {
      id: `sch_${Date.now()}`,
      title: title.trim(),
      amountHTG: value,
      counterparty: counterparty.startsWith("@")
        ? counterparty
        : `@${counterparty}`,
      dueDate: new Date(`${dueDate}T09:00:00`).toISOString(),
      type,
      frequency,
      status: "PENDING",
      reminders: { daysBefore: days, channel },
    };
    addScheduledPayment(payment);
    setCreated(payment);
    showToast("Peman an planifye!", "success");
  };

  // ------------------------------------------------------ Success view
  if (created) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Peman pwograme" />

        <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
          <div className="mt-2 flex flex-col items-center rounded-3xl bg-card p-6 text-center ring-1 ring-border">
            <span className="animate-pop flex size-16 items-center justify-center rounded-full bg-success text-white shadow-xl">
              <Check className="size-8" strokeWidth={3} />
            </span>
            <h1 className="mt-4 text-xl font-extrabold">Planifye!</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {created.title} ·{" "}
              {new Intl.DateTimeFormat("fr-FR", {
                day: "numeric",
                month: "long",
              }).format(new Date(created.dueDate))}
            </p>
            <p className="mt-2 text-3xl font-extrabold tabular-nums">
              {formatShortHTG(created.amountHTG)}
            </p>

            {/* QR du token */}
            <div className="mt-5 rounded-2xl bg-white p-3 shadow-inner">
              <QRCodeSVG
                value={shareUrl}
                size={140}
                fgColor="#1e2430"
                level="M"
              />
            </div>

            {/* Copie lien */}
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(shareUrl);
                setCopied(ok);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl bg-secondary px-4 py-3 transition active:scale-[0.98]"
            >
              <span className="truncate font-mono text-xs">{shareUrl}</span>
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
                {copied ? "Kopye!" : "Kopye lyen an"}
              </span>
            </button>

            <p className="mt-3 rounded-xl bg-primary/6 p-3 text-xs leading-relaxed font-medium text-primary">
              Lòt moun ka louvri lyen sa a pou konfime peman an. Rapèl yo ap
              voye{" "}
              {days.length > 0
                ? `${days.join(", ")} jou anvan`
                : "pa gen rapèl chwazi"}
              .
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <PrimaryButton onClick={() => push("scheduled-payments")}>
              <CalendarDays className="size-5" /> Wè peman mwen yo
            </PrimaryButton>
            <PrimaryButton variant="secondary" onClick={() => push("home")}>
              Fini
            </PrimaryButton>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------- Create form
  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Planifye yon peman"
        subtitle={`${scheduledPayments.length} deja aktif`}
      />

      <div className="no-scrollbar min-h-0 flex flex-1 flex-col overflow-y-auto px-6 pb-4">
        <Field
          label="Tit"
          icon={CalendarClock}
          placeholder="Lwaye, faktirè..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="mt-4">
          <Field
            label={
              type === "outgoing"
                ? "Resevwa lajan (tag)"
                : "Moun k ap peye (tag)"
            }
            icon={AtSign}
            placeholder="@kontak"
            value={counterparty}
            onChange={(e) =>
              setCounterparty(
                e.target.value.startsWith("@")
                  ? e.target.value
                  : `@${e.target.value}`,
              )
            }
          />
        </div>

        {/* Type */}
        <p className="mb-2 mt-4 px-1 text-sm font-semibold text-muted-foreground">
          Sens
        </p>
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary p-1.5">
          {(["outgoing", "incoming"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "rounded-xl py-2.5 text-xs font-bold transition-all",
                type === t
                  ? "bg-card text-primary shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              {t === "outgoing" ? "M ap peye" : "M ap resevwa"}
            </button>
          ))}
        </div>

        {/* Due date */}
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-semibold">
            Dat egzekisyon
          </span>
          <span className="flex h-13 items-center gap-3 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <CalendarDays
              className="size-5 shrink-0 text-muted-foreground"
              strokeWidth={2}
            />
            <input
              type="date"
              min={todayISO}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-full w-full bg-transparent text-[15px] font-medium outline-none"
            />
          </span>
        </label>

        {/* Frequency */}
        <p className="mb-2 mt-4 px-1 text-sm font-semibold text-muted-foreground">
          Repetisyon
        </p>
        <div className="flex gap-2">
          {frequencies.map((f) => {
            const on = frequency === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFrequency(f.id)}
                className={cn(
                  "flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all active:scale-95",
                  on
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-secondary-foreground",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Reminders */}
        <p className="mb-2 mt-4 px-1 text-sm font-semibold text-muted-foreground">
          Rapèl yo
        </p>
        <div className="flex flex-wrap gap-2">
          {dayOptions.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                setDays((ds) =>
                  ds.includes(d)
                    ? ds.filter((x) => x !== d)
                    : [...ds, d].sort((a, b) => b - a),
                )
              }
              className={cn(
                "rounded-full px-3.5 py-2 text-xs font-bold transition-all active:scale-95",
                days.includes(d)
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              {d} jou
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary p-1.5">
          {(Object.keys(channelLabel) as Array<keyof typeof channelLabel>).map(
            (c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChannel(c)}
                className={cn(
                  "rounded-xl py-2 text-xs font-bold transition-all",
                  channel === c
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground",
                )}
              >
                {channelLabel[c]}
              </button>
            ),
          )}
        </div>

        {/* Amount */}
        <div className="flex flex-1 flex-col items-center justify-center py-3">
          <p
            className={cn(
              "text-5xl font-extrabold tabular-nums transition-colors",
              value === 0 ? "text-muted-foreground/40" : "text-foreground",
            )}
          >
            {value === 0 ? "0" : new Intl.NumberFormat("fr-FR").format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">
              HTG
            </span>
          </p>
        </div>

        <div className="pb-4">
          <Keypad
            size="sm"
            className="mb-2"
            onKey={(d) =>
              setAmount((a) => (a.length < 7 ? (a === "0" ? d : a + d) : a))
            }
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton disabled={!canCreate} onClick={create}>
            <Check className="size-5" strokeWidth={2.6} />
            Planifye {value > 0 ? formatShortHTG(value) : ""}
          </PrimaryButton>
          {!dueDate && value > 0 && title ? (
            <p className="mt-2 text-center text-xs font-semibold text-accent">
              Chwazi dat egzekisyon an.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
