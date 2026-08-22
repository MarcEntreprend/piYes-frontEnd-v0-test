"use client";

import { useMemo, useState } from "react";
import {
  X,
  Search,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Landmark,
  Smartphone,
  QrCode,
  CalendarClock,
  TicketPercent,
  Crown,
  Globe,
  ArrowLeftRight,
  CreditCard,
  Calculator,
  BarChart3,
  KeyRound,
  ShieldCheck,
  Shield,
  Bell,
  Eye,
  HelpCircle,
  Headset,
  MessageSquareHeart,
  BadgeCheck,
  Users,
  Store,
  FileText,
  SlidersHorizontal,
  Wallet,
  Sparkles,
} from "lucide-react";
import { StatusBar } from "./status-bar";
import { Avatar } from "./avatar";
import { useNav } from "./navigation";
import { contacts } from "@/lib/data/contacts";
import { transactions } from "@/lib/data/transactions";
import { formatShortHTG } from "@/lib/format";
import {
  normalizeText,
  similarity,
  highlightElement,
} from "@/lib/search-utils";
import { cn } from "@/lib/utils";

type Category =
  | "Aksyon"
  | "Paj"
  | "Sèvis"
  | "Paramèt"
  | "Kontak"
  | "Tranzaksyon";

type Item = {
  key: string;
  label: string;
  sub?: string;
  category: Category;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  keywords?: string;
  /** Bloc/ligne à surligner après navigation (optionnel — les pages entières n'en ont pas besoin). */
  targetId?: string;
  go: (nav: ReturnType<typeof useNav>) => void;
};

const RECENT_KEY = "piyes-recent-searches";
const POPULAR = [
  "Voye",
  "Depo",
  "Rapò",
  "Lang",
  "Kat vityèl",
  "Planifye",
  "Verifye resi",
];

function HomeIcon({
  className,
  strokeWidth,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </svg>
  );
}

/** Index global de l'app. targetId : bloc à surligner après navigation. */
function buildIndex(nav: ReturnType<typeof useNav>): Item[] {
  const g = nav.goTab;
  const p = nav.push;
  return [
    {
      key: "a-send",
      label: "Voye lajan",
      category: "Aksyon",
      Icon: ArrowUpRight,
      keywords: "send transfer envoyer money",
      go: () => p("send"),
    },
    {
      key: "a-recv",
      label: "Resevwa / Mande lajan",
      category: "Aksyon",
      Icon: ArrowDownLeft,
      keywords: "receive request demander money",
      go: () => p("request-payment"),
    },
    {
      key: "a-dep",
      label: "Depo",
      category: "Aksyon",
      Icon: Plus,
      keywords: "deposit ajouter recharger topup moncash",
      go: () => p("deposit"),
    },
    {
      key: "a-wd",
      label: "Retire kach",
      category: "Aksyon",
      Icon: Landmark,
      keywords: "withdraw retirer cash agent atm code",
      go: () => p("withdraw"),
    },
    {
      key: "a-scan",
      label: "Eskane yon QR",
      category: "Aksyon",
      Icon: QrCode,
      keywords: "scan qr scanner payer",
      go: () => p("scan"),
    },
    {
      key: "a-rech",
      label: "Rechaj telefòn",
      category: "Aksyon",
      Icon: Smartphone,
      keywords: "recharge credit digicel natcom",
      go: () => p("mobile-recharge"),
    },
    {
      key: "a-intl",
      label: "Vireman entènasyonal",
      category: "Aksyon",
      Icon: Globe,
      keywords: "international transfert wise usa etranger",
      go: () => p("international-providers"),
    },
    {
      key: "a-bank",
      label: "Vireman antre bank",
      category: "Aksyon",
      Icon: ArrowLeftRight,
      keywords: "interbank unibank sogebank virement",
      go: () => p("interbank-transfer"),
    },
    {
      key: "a-sched",
      label: "Planifye yon peman",
      category: "Aksyon",
      Icon: CalendarClock,
      keywords: "schedule rappel reminder planifier",
      go: () => p("scheduler-create"),
    },

    {
      key: "p-home",
      label: "Akèy",
      category: "Paj",
      Icon: HomeIcon,
      keywords: "home accueil balans dashboard",
      go: () => g("home"),
    },
    {
      key: "p-act",
      label: "Aktivite - istwa tranzaksyon",
      category: "Paj",
      Icon: BarChart3,
      keywords: "history historique activity istwa transactions",
      go: () => g("activity"),
    },
    {
      key: "p-wal",
      label: "Bous / kont ki konekte",
      category: "Paj",
      Icon: Wallet,
      keywords: "wallet bous banques comptes linked",
      go: () => g("wallet"),
    },
    {
      key: "p-prof",
      label: "Profil mwen",
      category: "Paj",
      Icon: Crown,
      keywords: "profile profil compte",
      go: () => g("profile"),
    },
    {
      key: "p-cont",
      label: "Kontak yo",
      category: "Paj",
      Icon: Users,
      keywords: "contacts amis friends zanmi",
      go: () => p("contacts"),
    },
    {
      key: "p-inter",
      label: "Entèraksyon pa kontak",
      category: "Paj",
      Icon: Users,
      keywords: "interactions historique par personne",
      go: () => p("transfer-interactions"),
    },
    {
      key: "p-idv",
      label: "Verifye idantite mwen",
      category: "Paj",
      Icon: BadgeCheck,
      keywords: "identity kyc persona verifier identite",
      go: () => p("identity-verification"),
    },
    {
      key: "p-ver",
      label: "Verifye yon resi (referans)",
      category: "Paj",
      Icon: BadgeCheck,
      keywords: "verify receipt resi authentique authentic",
      go: () => p("verification"),
    },

    {
      key: "s-mkt",
      label: "Sèvis ak peman",
      category: "Sèvis",
      Icon: Store,
      keywords: "services market paiements",
      go: () => p("services-market"),
    },
    {
      key: "s-cards",
      label: "Kat vityèl",
      category: "Sèvis",
      Icon: CreditCard,
      keywords: "cards cartes virtuelles freeze geler",
      go: () => p("cards-hub"),
    },
    {
      key: "s-tools",
      label: "Kalkilatris (zouti finansye)",
      category: "Sèvis",
      Icon: Calculator,
      keywords: "calculator kalkilatris zouti calculatrice outils finansye",
      go: () => p("financial-tools"),
    },
    {
      key: "s-report",
      label: "Rapò & analiz",
      category: "Sèvis",
      Icon: BarChart3,
      keywords: "report stats analyse graphiques export csv relevo",
      go: () => p("report"),
    },
    {
      key: "s-promo",
      label: "Pwomosyon",
      category: "Sèvis",
      Icon: TicketPercent,
      keywords: "promotions codes promos kachbak",
      go: () => p("promotions"),
    },
    {
      key: "s-plans",
      label: "Club piYès - abònman",
      category: "Sèvis",
      Icon: Crown,
      keywords: "plans subscription abonnement club fidélité",
      go: () => p("plans"),
    },

    {
      key: "t-set",
      label: "Paramèt",
      category: "Paramèt",
      Icon: SlidersHorizontal,
      keywords: "settings paramètres réglages",
      go: () => p("settings"),
    },
    {
      key: "t-lang",
      label: "Lang (chanje lang app la)",
      category: "Paramèt",
      Icon: Globe,
      targetId: "profile-language",
      keywords: "lang language langue kreyol francais english traduction",
      go: () => g("profile"),
    },
    {
      key: "t-sec",
      label: "Sekirite & PIN",
      category: "Paramèt",
      Icon: ShieldCheck,
      keywords: "security pin password sessions appareils mfa",
      go: () => p("security"),
    },
    {
      key: "t-pin",
      label: "Chanje kòd sekrè (PIN)",
      category: "Paramèt",
      Icon: ShieldCheck,
      targetId: "security-changepin",
      keywords: "change pin changer code mot de passe",
      go: () => p("security"),
    },
    {
      key: "t-dev",
      label: "Aparèy ki konekte (sesyon)",
      category: "Paramèt",
      Icon: Smartphone,
      targetId: "security-sessions",
      keywords: "sessions devices logout deconnecter appareils",
      go: () => p("security"),
    },
    {
      key: "t-keys",
      label: "Kle peman (@tag, imèl…)",
      category: "Paramèt",
      Icon: KeyRound,
      keywords: "keys pix clés identité tag email",
      go: () => p("keys-management"),
    },
    {
      key: "t-kset",
      label: "Jere kle idantite",
      category: "Paramèt",
      Icon: KeyRound,
      keywords: "keys settings gérer clés verify otp",
      go: () => p("keys-settings"),
    },
    {
      key: "t-ob",
      label: "Open Banking & kle API",
      category: "Paramèt",
      Icon: KeyRound,
      keywords: "open banking api developer obp x-api-key",
      go: () => p("open-banking"),
    },
    {
      key: "t-notif",
      label: "Notifikasyon",
      category: "Paramèt",
      Icon: Bell,
      keywords: "notifications alerts push",
      go: () => p("notifications"),
    },
    {
      key: "t-nset",
      label: "Paramèt notifikasyon",
      category: "Paramèt",
      Icon: Bell,
      keywords: "notification preferences préférences push sms email",
      go: () => p("notifications-settings"),
    },
    {
      key: "t-priv",
      label: "Vi prive & blokaj",
      category: "Paramèt",
      Icon: Shield,
      keywords: "privacy bloquer blocked visibilité confidentialite",
      go: () => p("privacy-settings"),
    },
    {
      key: "t-help",
      label: "Èd ak sipò (FAQ)",
      category: "Paramèt",
      Icon: HelpCircle,
      keywords: "help aide faq support question ed sipo",
      go: () => p("help-center"),
    },
    {
      key: "t-sup",
      label: "Sipò kliyan",
      category: "Paramèt",
      Icon: Headset,
      keywords: "support chat téléphone email contacter",
      go: () => p("support"),
    },
    {
      key: "t-fb",
      label: "Fè yon fidbak",
      category: "Paramèt",
      Icon: MessageSquareHeart,
      keywords: "feedback avis note étoiles suggestion",
      go: () => p("feedback"),
    },
    {
      key: "t-adv",
      label: "Paramèt avanse (debug)",
      category: "Paramèt",
      Icon: SlidersHorizontal,
      keywords: "advanced debug santé api decrypt",
      go: () => p("advanced"),
    },
    {
      key: "t-legal",
      label: "Legal - kondisyon & vi prive",
      category: "Paramèt",
      Icon: FileText,
      keywords: "legal terms cgu confidentialité about conditions",
      go: () => p("legal", { legalType: "about" }),
    },
    {
      key: "t-qr",
      label: "Kòd QR peman pèmanan",
      category: "Paramèt",
      Icon: QrCode,
      targetId: "settings-qr",
      keywords: "qr code permanent partager tag receive",
      go: () => p("settings"),
    },
    {
      key: "t-theme",
      label: "Tèm & aparans (blè, nuit…)",
      category: "Paramèt",
      Icon: Sparkles,
      targetId: "settings-appearance",
      keywords: "theme dark light appearance couleur police font size",
      go: () => p("settings"),
    },
    {
      key: "t-font",
      label: "Gwosè tekswa",
      category: "Paramèt",
      Icon: SlidersHorizontal,
      targetId: "settings-fontsize",
      keywords: "font size texte police agrandir",
      go: () => p("settings"),
    },
    {
      key: "t-out",
      label: "Dekonekte / sesyon yo",
      category: "Paramèt",
      Icon: X,
      targetId: "profile-logout",
      keywords: "logout deconnexion quitter sortir sessions",
      go: () => g("profile"),
    },
  ];
}

const CATEGORY_ORDER: Category[] = [
  "Aksyon",
  "Paj",
  "Sèvis",
  "Paramèt",
  "Kontak",
  "Tranzaksyon",
];

export function GlobalSearchPanel({ onClose }: { onClose: () => void }) {
  const nav = useNav();
  const [query, setQuery] = useState("");
  const [recents, setRecents] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
    } catch {
      return [];
    }
  });

  const index = useMemo(() => buildIndex(nav), [nav]);

  const contactHits = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    return contacts
      .filter(
        (c) =>
          normalizeText(c.name).includes(q) || normalizeText(c.tag).includes(q),
      )
      .slice(0, 4);
  }, [query]);

  const txHits = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    return transactions
      .filter(
        (t) =>
          normalizeText(t.title).includes(q) ||
          normalizeText(t.reference).includes(q),
      )
      .slice(0, 4);
  }, [query]);

  const itemHits = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    return index
      .filter((it) => {
        const hay = `${normalizeText(it.label)} ${normalizeText(it.keywords ?? "")}`;
        return hay.includes(q);
      })
      .slice(0, 12);
  }, [query, index]);

  /** « Eske ou te vle di » — meilleure proximité quand aucun résultat exact. */
  const realSuggestion = useMemo(() => {
    const raw = query.trim();
    if (raw.length < 2) return null;
    if (itemHits.length > 0 || contactHits.length > 0 || txHits.length > 0)
      return null;
    const nq = normalizeText(raw);
    let best: { item: Item; score: number } | null = null;
    for (const it of index) {
      const candidates = [
        it.label,
        ...(it.keywords ? it.keywords.split(" ") : []),
      ];
      for (const cand of candidates) {
        const nc = normalizeText(cand);
        if (!nc) continue;
        const score = similarity(nq, nc);
        if (!best || score > best.score) best = { item: it, score };
      }
    }
    if (best && best.score >= 0.55) return best.item;
    return null;
  }, [query, itemHits, contactHits, txHits, index]);

  /** Mémorise une recherche (dédupliqué sans accents/casse, max 5). */
  const remember = (label: string) => {
    const clean = label.trim();
    if (normalizeText(clean).length < 2) return;
    setRecents((r) => {
      const next = [
        clean,
        ...r.filter((x) => normalizeText(x) !== normalizeText(clean)),
      ].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* noop */
      }
      return next;
    });
  };

  /** Entrée : ouvre le premier résultat. */
  const openFirst = () => {
    if (itemHits.length > 0) navigateItem(itemHits[0], query.trim());
    else if (contactHits.length > 0) {
      remember(query.trim());
      nav.push("contact-detail", { contact: contactHits[0] });
      onClose();
    } else if (txHits.length > 0) {
      remember(query.trim());
      nav.push("transaction", { transactionId: txHits[0].id });
      onClose();
    }
  };

  /** Navigation + surlignage du bloc ciblé si l'entrée en a un. */
  const navigateItem = (it: Item, searchLabel?: string) => {
    if (searchLabel) remember(searchLabel);
    it.go(nav);
    onClose();
    if (it.targetId) highlightElement(it.targetId);
  };

  const grouped = useMemo(() => {
    const map = new Map<Category, Item[]>();
    for (const it of itemHits) {
      if (!map.has(it.category)) map.set(it.category, []);
      map.get(it.category)!.push(it);
    }
    return CATEGORY_ORDER.filter((c) => map.has(c)).map((c) => ({
      category: c,
      items: map.get(c)!,
    }));
  }, [itemHits]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="absolute inset-0 z-60 flex flex-col bg-background">
      <StatusBar />
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3">
        <span className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-input bg-card px-3 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
          <Search
            className="size-5 shrink-0 text-muted-foreground"
            strokeWidth={2}
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && openFirst()}
            placeholder="Chèche tout nan app la…"
            className="h-full w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/60"
          />
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fèmen rechèch la"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary transition active:scale-90"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-8">
        {/* Idle : populè + rechèch resan */}
        {!hasQuery ? (
          <>
            <h2 className="mb-2 mt-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Rechèch popilè
            </h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((pLabel) => (
                <button
                  key={pLabel}
                  type="button"
                  onClick={() => setQuery(pLabel)}
                  className="rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold transition active:scale-95 hover:bg-muted"
                >
                  {pLabel}
                </button>
              ))}
            </div>

            {recents.length > 0 ? (
              <>
                <div className="mb-2 mt-5 flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Rechèch resan
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setRecents([]);
                      localStorage.removeItem(RECENT_KEY);
                    }}
                    className="text-xs font-semibold text-destructive"
                  >
                    Efase
                  </button>
                </div>
                <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                  {recents.map((r, i) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setQuery(r)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-secondary",
                        i > 0 && "border-t border-border",
                      )}
                    >
                      <Clock className="size-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1 text-sm font-medium">{r}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {/* Raccourcis principaux quand vide */}
            <h2 className="mb-2 mt-5 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Aksè rapid
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {index.slice(0, 6).map((it) => (
                <button
                  key={it.key}
                  type="button"
                  onClick={() => navigateItem(it)}
                  className="flex items-center gap-2.5 rounded-2xl bg-card p-3.5 text-left ring-1 ring-border transition active:scale-[0.98]"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <it.Icon className="size-4.5" strokeWidth={2.2} />
                  </span>
                  <span className="truncate text-sm font-bold">{it.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Suggestion floue — « Eske ou te vle di » */}
            {realSuggestion ? (
              <button
                type="button"
                onClick={() => navigateItem(realSuggestion, query.trim())}
                className="animate-rise mt-3 flex w-full items-center gap-2.5 rounded-2xl bg-primary/8 px-4 py-3.5 text-left ring-1 ring-primary/25 transition active:scale-[0.99]"
              >
                <Sparkles className="size-4.5 shrink-0 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Èske ou te vle di{" "}
                  <span className="font-extrabold text-primary">
                    « {realSuggestion.label} »
                  </span>{" "}
                  ?
                </p>
              </button>
            ) : null}

            {/* Sections app */}
            {grouped.map(({ category, items }) => (
              <div key={category}>
                <h2 className="mb-1 mt-4 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  {category}
                </h2>
                <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                  {items.map((it) => (
                    <button
                      key={it.key}
                      type="button"
                      onClick={() => navigateItem(it, query.trim())}
                      className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-secondary active:bg-muted"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <it.Icon className="size-4.5" strokeWidth={2.2} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold leading-tight">
                          {it.label}
                        </span>
                        {it.targetId ? (
                          <span className="block truncate text-[11px] text-muted-foreground">
                            Blok nan paj la - pou w sere w
                          </span>
                        ) : null}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Kontak */}
            {contactHits.length > 0 ? (
              <div>
                <h2 className="mb-1 mt-4 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Kontak
                </h2>
                <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                  {contactHits.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        remember(query.trim());
                        nav.push("contact-detail", { contact: c });
                        onClose();
                      }}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-secondary"
                    >
                      <Avatar
                        initials={c.initials}
                        color={c.avatarColor}
                        src={c.avatarUrl}
                        size="sm"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">
                        {c.name}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {c.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Tranzaksyon */}
            {txHits.length > 0 ? (
              <div>
                <h2 className="mb-1 mt-4 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Tranzaksyon
                </h2>
                <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                  {txHits.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        remember(query.trim());
                        nav.push("transaction", { transactionId: t.id });
                        onClose();
                      }}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-secondary"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                        {t.type === "receive" || t.type === "deposit" ? (
                          <ArrowDownLeft className="size-4 text-success" />
                        ) : (
                          <ArrowUpRight className="size-4 text-muted-foreground" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {t.title}
                      </span>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">
                        {formatShortHTG(t.amountHTG)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {grouped.length === 0 &&
            contactHits.length === 0 &&
            txHits.length === 0 &&
            !realSuggestion ? (
              <p className="mt-16 text-center text-sm text-muted-foreground">
                Pa gen rezilta pou « {query} ».
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
