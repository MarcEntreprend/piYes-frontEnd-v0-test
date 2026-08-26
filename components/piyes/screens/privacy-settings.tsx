// components/piyes/screens/privacy-settings.tsx

"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  CreditCard,
  AtSign,
  Phone,
  Megaphone,
  Check,
  Ban,
  Users,
  X,
  Search,
} from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { PrimaryButton } from "../primary-button";
import { Toggle } from "../toggle";
import { useToast } from "../toast";
import { mockPrivacySettings } from "@/data";
import { contacts } from "@/lib/data/contacts";
import { cn } from "@/lib/utils";

type Audience = "everyone" | "non_contacts" | "specifics";
type Visibility = "everyone" | "contacts_only" | "mutual_only" | "private";

const audienceLabel: Record<Audience, string> = {
  everyone: "Tout moun",
  non_contacts: "Sèlman pa-kontak yo",
  specifics: "Kontak spesifik",
};

const visibilityLabel: Record<Visibility, { label: string; sub: string }> = {
  everyone: { label: "Tout moun", sub: "Nenpòt itilizatè ka wè pwofil ou" },
  contacts_only: { label: "Kontak mwen yo", sub: "Sèlman zanmi ou ka wè l" },
  mutual_only: {
    label: "Zanmi komen",
    sub: "Moun ou gen zanmi an komen avèk yo",
  },
  private: { label: "Prive", sub: "Pèsonn pa ka wè pwofil ou" },
};

const KEY = "piyes-privacy-v2";

function loadSaved(): {
  toggles: typeof mockPrivacySettings;
  requests: Audience;
  transfers: Audience;
  visibility: Visibility;
  blocked: string[];
} {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* noop */
  }
  return {
    toggles: mockPrivacySettings,
    requests: "everyone",
    transfers: "everyone",
    visibility: "contacts_only",
    blocked: [],
  };
}

export function PrivacySettingsScreen() {
  const { showToast } = useToast();
  const saved = useMemo(() => loadSaved(), []);
  const [toggles, setToggles] = useState(saved.toggles);
  const [requests, setRequests] = useState<Audience>(saved.requests);
  const [transfers, setTransfers] = useState<Audience>(saved.transfers);
  const [visibility, setVisibility] = useState<Visibility>(saved.visibility);
  const [blocked, setBlocked] = useState<string[]>(saved.blocked);
  const [blockInput, setBlockInput] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [savedFlag, setSaved] = useState(false);

  const toggleList: {
    key: keyof typeof mockPrivacySettings;
    label: string;
    hint: string;
    Icon: typeof Eye;
  }[] = [
    {
      key: "showBalance",
      label: "Montre balans mwen",
      hint: "Wè balans la san bloke sou akèy la",
      Icon: Eye,
    },
    {
      key: "showTransactionDetails",
      label: "Detay tranzaksyon yo",
      hint: "Afiche ti detay yo nan lis la",
      Icon: CreditCard,
    },
    {
      key: "allowTagSearch",
      label: "Chèchab pa tag",
      hint: "Pèmèt moun jwenn ou ak @tag ou",
      Icon: AtSign,
    },
    {
      key: "allowPhoneSearch",
      label: "Chèchab pa telefòn",
      hint: "Pèmèt moun jwenn ou ak nimewo ou",
      Icon: Phone,
    },
    {
      key: "receivePromotions",
      label: "Resevwa pwomosyon",
      hint: "Ofè espyal ak nouvòte piYès",
      Icon: Megaphone,
    },
  ];

  const save = () => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ toggles, requests, transfers, visibility, blocked }),
      );
    } catch {
      /* noop */
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
    showToast("Paramèt vi prive ou sove!", "success");
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Vi prive" />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-32">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Demandes */}
          <RadioGroup
            title="Demann zanmi soti nan"
            options={Object.entries(audienceLabel) as [Audience, string][]}
            value={requests}
            onChange={setRequests}
          />

          {/* Transferts entrants */}
          <RadioGroup
            title="Kapab voye w lajan"
            options={Object.entries(audienceLabel) as [Audience, string][]}
            value={transfers}
            onChange={setTransfers}
          />

          {/* Visibilité profil */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Kìyès ka wè pwofil ou
            </p>
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
              {(Object.keys(visibilityLabel) as Visibility[]).map((vOpt, i) => {
                const on = visibility === vOpt;
                return (
                  <button
                    key={vOpt}
                    type="button"
                    onClick={() => setVisibility(vOpt)}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary active:bg-muted",
                      i > 0 && "border-t border-border",
                      on && "bg-primary/5",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                        on ? "border-primary" : "border-input",
                      )}
                    >
                      {on ? (
                        <span className="size-2 rounded-full bg-primary" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-tight">
                        {visibilityLabel[vOpt].label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {visibilityLabel[vOpt].sub}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Toggles classiques */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Preferans
            </p>
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
              {toggleList.map(({ key, label, hint, Icon }, i) => {
                const on = toggles[key];
                return (
                  <div
                    key={key}
                    className="flex items-center gap-3 px-4 py-3.5"
                    style={{
                      borderTop:
                        i === 0 ? undefined : "1px solid var(--color-border)",
                    }}
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Icon className="size-4.5" strokeWidth={2.1} />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold leading-tight">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{hint}</p>
                    </div>
                    <Toggle
                      on={on}
                      onToggle={() =>
                        setToggles((t) => ({ ...t, [key]: !t[key] }))
                      }
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Blocage d'entités — picker contacts (V0: searchModal) + input */}
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-wide text-destructive">
                Bloke ({blocked.length})
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 text-[11px] font-bold text-destructive"
              >
                <Search className="size-3" /> Chwazi kontak
              </button>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <label className="flex h-12 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-destructive">
                <Ban className="size-4 shrink-0 text-muted-foreground" />
                <input
                  value={blockInput}
                  onChange={(e) =>
                    setBlockInput(
                      e.target.value.toLowerCase().replace(/[^a-z0-9_@]/g, ""),
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const tag = blockInput.startsWith("@")
                        ? blockInput
                        : `@${blockInput}`;
                      if (tag.length > 2 && !blocked.includes(tag))
                        setBlocked((b) => [...b, tag]);
                      setBlockInput("");
                    }
                  }}
                  placeholder="@non_pou bloke — peze Antre"
                  className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
                />
              </label>
              {blocked.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {blocked.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1.5 rounded-full bg-destructive/10 py-1.5 pl-3 pr-1.5 text-xs font-bold text-destructive"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() =>
                          setBlocked((b) => b.filter((x) => x !== tag))
                        }
                        aria-label={`Debloke ${tag}`}
                        className="flex size-5 items-center justify-center rounded-full bg-destructive/15 transition active:scale-90"
                      >
                        <X className="size-3" strokeWidth={3} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <Users className="mt-0.5 size-3.5 shrink-0" />
                  Moun bloke pa ka voye w demann ni lajan.
                </p>
              )}
            </div>
          </section>

          <PrimaryButton className="mt-2" onClick={save}>
            {savedFlag ? (
              <>
                <Check className="size-5" /> Sove!
              </>
            ) : (
              "Anrejistre paramèt yo"
            )}
          </PrimaryButton>
        </div>
      </div>

      {/* Picker contacts ciblé — data/contacts.ts */}
      {pickerOpen ? (
        <div className="absolute inset-0 z-50 flex items-end">
          <button type="button" aria-label="Fèmen" onClick={() => setPickerOpen(false)} className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
          <div className="relative max-h-[70%] w-full overflow-hidden rounded-t-[2rem] bg-card shadow-2xl">
            <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-input" />
            <div className="p-5">
              <h3 className="text-lg font-extrabold">Bloke yon kontak</h3>
              <label className="mt-3 flex h-11 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary">
                <Search className="size-4 text-muted-foreground" />
                <input value={pickerQuery} onChange={(e) => setPickerQuery(e.target.value)} placeholder="Chèche non oswa tag…" className="h-full w-full bg-transparent text-sm outline-none" />
              </label>
              <div className="mt-3 max-h-64 space-y-1 overflow-y-auto no-scrollbar">
                {contacts
                  .filter((c) => pickerQuery.trim() === '' || c.name.toLowerCase().includes(pickerQuery.toLowerCase()) || c.tag.toLowerCase().includes(pickerQuery.toLowerCase()))
                  .map((c) => {
                    const tag = c.tag.startsWith('@') ? c.tag : `@${c.tag}`
                    const already = blocked.includes(tag)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={already}
                        onClick={() => {
                          if (!already) setBlocked((b) => [...b, tag])
                          setPickerOpen(false)
                          setPickerQuery('')
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-secondary disabled:opacity-40"
                      >
                        <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-bold">{c.initials}</span>
                        <span className="flex-1">
                          <span className="block text-sm font-bold leading-tight">{c.name}</span>
                          <span className="block text-xs text-muted-foreground">{tag}</span>
                        </span>
                        {already ? <span className="text-xs font-bold text-destructive">Bloke</span> : null}
                      </button>
                    )
                  })}
              </div>
              <button type="button" onClick={() => setPickerOpen(false)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-sm font-bold">
                <X className="size-4" /> Fèmen
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RadioGroup({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: [string, string][];
  value: string;
  onChange: (v: never) => void;
}) {
  return (
    <section>
      <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        {options.map(([optKey, optLabel], i) => {
          const on = value === optKey;
          return (
            <button
              key={optKey}
              type="button"
              onClick={() => onChange(optKey as never)}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary active:bg-muted",
                i > 0 && "border-t border-border",
                on && "bg-primary/5",
              )}
            >
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                  on ? "border-primary" : "border-input",
                )}
              >
                {on ? (
                  <span className="size-2 rounded-full bg-primary" />
                ) : null}
              </span>
              <span className="flex-1 text-sm font-semibold">{optLabel}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
