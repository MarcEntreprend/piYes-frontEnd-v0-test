// components\piyes\screens\send-amount.tsx

"use client";

import { useEffect, useState } from "react";
import { Lock, Pencil } from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Avatar } from "../avatar";
import { Keypad } from "../keypad";
import { PrimaryButton } from "../primary-button";
import { useNav } from "../navigation";
import { currentUser } from "@/lib/data/user";
import { formatShortHTG } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Contact } from "@/lib/types";

const quickAmounts = [500, 1000, 2500, 5000];
const PIN_LENGTH = 4;

const fallbackContact: Contact = {
  id: "self",
  name: "Kont piYès",
  tag: currentUser.tag,
  phone: currentUser.phone,
  initials: "PY",
  avatarColor: "primary",
  favorite: false,
};

export function SendAmountScreen() {
  const { payload, push } = useNav();
  const contact = payload.contact ?? fallbackContact;
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState("");

  const value = Number(amount || "0");
  const tooMuch = value > currentUser.balanceHTG;
  const canSend = value > 0 && !tooMuch;

  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      const t = setTimeout(
        () => push("send-success", { contact, amount: value, note }),
        280,
      );
      return () => clearTimeout(t);
    }
  }, [pin, push, contact, value, note]);

  if (!contact) return null;

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Konbyen?" />

      <div className="flex flex-1 flex-col px-6">
        {/* Recipient */}
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
          <Avatar
            initials={contact.initials}
            color={contact.avatarColor}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold leading-tight">
              {contact.name}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {contact.tag}
            </p>
          </div>
          <span className="rounded-full bg-success/12 px-2.5 py-1 text-xs font-semibold text-success">
            piYès
          </span>
        </div>

        {/* Amount */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <p
            className={cn(
              "text-5xl font-extrabold tabular-nums transition-colors",
              value === 0
                ? "text-muted-foreground/40"
                : tooMuch
                  ? "text-destructive"
                  : "text-foreground",
            )}
          >
            {value === 0 ? "0" : new Intl.NumberFormat("fr-FR").format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">
              HTG
            </span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {tooMuch
              ? "Balans ou pa sifi"
              : `Balans: ${formatShortHTG(currentUser.balanceHTG)}`}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {quickAmounts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setAmount(String(q))}
                className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted active:scale-95"
              >
                {new Intl.NumberFormat("fr-FR").format(q)}
              </button>
            ))}
          </div>

          {/* Note */}
          <label className="mt-5 flex w-full items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
            <Pencil className="size-4 text-muted-foreground" />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ajoute yon nòt (opsyonèl)"
              className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </label>
        </div>

        <div className="pb-4">
          <Keypad
            className="mb-3"
            onKey={(d) =>
              setAmount((a) => (a.length < 7 ? (a === "0" ? d : a + d) : a))
            }
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton disabled={!canSend} onClick={() => setShowPin(true)}>
            Voye {value > 0 ? formatShortHTG(value) : ""}
          </PrimaryButton>
        </div>
      </div>

      {/* PIN confirmation sheet */}
      {showPin ? (
        <PinSheet pin={pin} setPin={setPin} onClose={() => setShowPin(false)} />
      ) : null}
    </div>
  );
}

function PinSheet({
  pin,
  setPin,
  onClose,
}: {
  pin: string;
  setPin: (fn: (p: string) => string) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="size-6" strokeWidth={2.2} />
          </span>
          <h2 className="mt-3 text-lg font-extrabold">Antre kòd sekrè ou</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pou konfime peman an
          </p>
          <div className="mt-5 flex gap-4">
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "size-4 rounded-full transition-all duration-200",
                  i < pin.length ? "scale-110 bg-primary" : "bg-input",
                )}
              />
            ))}
          </div>
        </div>
        <Keypad
          className="mt-6"
          onKey={(d) => setPin((p) => (p.length < PIN_LENGTH ? p + d : p))}
          onDelete={() => setPin((p) => p.slice(0, -1))}
        />
      </div>
    </div>
  );
}
