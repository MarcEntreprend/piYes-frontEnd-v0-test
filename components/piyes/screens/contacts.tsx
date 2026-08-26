// components/piyes/screens/contacts.tsx

'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  ChevronRight,
  UserPlus,
  RefreshCcw,
  UserCheck,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Eye,
  AtSign,
  Mail,
  Phone,
  Check,
  Star,
  MessageSquare,
} from 'lucide-react'

import { useScrollRestore } from '@/lib/scroll-restore'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import {
  contacts as contactStore,
  addContact,
  toggleFavorite,
} from '@/lib/data/contacts'
import {
  incomingFriendshipRequests,
  acceptFriendship,
  cancelFriendship,
} from '@/lib/data/friendship'
import { resolveRecipient } from '@/lib/data/finance'
import { mockResolveByPhones } from '@/data'
import type { Contact } from '@/lib/types'
import { cn } from '@/lib/utils'

type KeyKind = 'tag' | 'email' | 'phone'

export function ContactsScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()
  const [, bump] = useState(0)
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [quickContact, setQuickContact] = useState<Contact | null>(null)
  const [synced, setSynced] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const syncContacts = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setSynced(true)
    }, 800)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return contactStore
    return contactStore.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q) ||
        c.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')),
    )
  }, [query, contactStore.length, createOpen])

  const favorites = filtered.filter((c) => c.favorite)
  const others = filtered.filter((c) => !c.favorite)
  // Section « Resan » (port v0) — tri par dernier montant envoyé connu.
  const recents = [...filtered]
    .filter((c) => (c.lastSentHTG ?? 0) > 0)
    .sort((a, b) => (b.lastSentHTG ?? 0) - (a.lastSentHTG ?? 0))
    .slice(0, 6)
  const recentIds = new Set(recents.map((c) => c.id))

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kontak"
        onBack={back}
        right={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            aria-label="Nouvo kontak"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all active:scale-90"
          >
            <UserPlus className="size-5" strokeWidth={2.4} />
          </button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Friendship requests */}
          {incomingFriendshipRequests.length > 0 && (
            <div className="rounded-2xl border border-accent/20 bg-accent/8 px-4 py-3">
              <p className="text-sm font-bold text-accent">
                {incomingFriendshipRequests.length} demann zanmi
              </p>
              <div className="mt-1 flex flex-col gap-2">
                {incomingFriendshipRequests.map((r) => (
                  <div key={r.id} className="flex items-center gap-2.5">
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
                      {r.from.name} · {r.from.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        acceptFriendship(r.id)
                        showToast(`Ou aksepte ${r.from.name}!`, 'success')
                        bump((n) => n + 1)
                      }}
                      aria-label="Aksepte"
                      className="flex size-7 items-center justify-center rounded-full bg-success/15 text-success transition active:scale-90"
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        cancelFriendship(r.from.id)
                        showToast('Demann lan refize.', 'info')
                        bump((n) => n + 1)
                      }}
                      aria-label="Refize"
                      className="flex size-7 items-center justify-center rounded-full bg-destructive/10 text-destructive transition active:scale-90"
                    >
                      <X className="size-3.5" strokeWidth={3} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Phone contacts sync */}
          {synced ? (
            <div className="rounded-2xl border border-success/20 bg-success/8 p-3.5">
              <p className="flex items-center gap-1.5 text-sm font-bold text-success">
                <UserCheck className="size-4" />
                {mockResolveByPhones.resolved.length} kontak jwenn sou piYès
              </p>
              <div className="mt-1 flex flex-col">
                {mockResolveByPhones.resolved.map((r) => (
                  <button
                    key={r.user.id}
                    type="button"
                    onClick={() =>
                      push('send-amount', {
                        contact: {
                          id: r.user.id,
                          name: r.user.name,
                          tag: r.user.tag,
                          phone: r.phone,
                          initials: r.user.name
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join(''),
                          avatarColor: 'chart-4',
                          favorite: false,
                        },
                      })
                    }
                    className="flex items-center justify-between py-1.5 text-left"
                  >
                    <span className="text-sm font-semibold">{r.user.name}</span>
                    <span className="text-xs font-medium text-primary">{r.user.tag}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={syncContacts}
              disabled={syncing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/70 py-3.5 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98] disabled:opacity-60"
            >
              <RefreshCcw className={cn('size-4', syncing && 'animate-spin')} />
              {syncing ? 'N ap senkronize…' : 'Senkronize kontak telefòn ou'}
            </button>
          )}

          {/* Search */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <Search className="size-5 text-muted-foreground" strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche yon kontak"
              className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </div>

          {/* Lists */}
          {recents.length > 0 ? (
            <Section title="Resan">
              {recents.map((c) => (
                <ContactRow
                  key={c.id}
                  contact={c}
                  onClick={() => setQuickContact(c)}
                  onToggleFav={() => {
                    toggleFavorite(c.id)
                    bump((n) => n + 1)
                  }}
                />
              ))}
            </Section>
          ) : null}

          {favorites.filter((c) => !recentIds.has(c.id)).length > 0 && (
            <Section title="Favori">
              {favorites
                .filter((c) => !recentIds.has(c.id))
                .map((c) => (
                  <ContactRow key={c.id} contact={c} onClick={() => setQuickContact(c)} />
                ))}
            </Section>
          )}

          {others.length > 0 && (
            <Section title="Tout kontak">
              {others.map((c) => (
                <ContactRow
                  key={c.id}
                  contact={c}
                  hideFav={recentIds.has(c.id)}
                  onClick={() => setQuickContact(c)}
                  onToggleFav={() => {
                    toggleFavorite(c.id)
                    bump((n) => n + 1)
                  }}
                />
              ))}
            </Section>
          )}

          {filtered.length === 0 && (
            <p className="mt-12 text-center text-muted-foreground">Pa gen kontak ki koresponn.</p>
          )}
        </div>
      </div>

      {/* Quick actions sheet */}
      {quickContact && (
        <Overlay onClose={() => setQuickContact(null)}>
          <div className="flex flex-col items-center text-center">
            <Avatar
              initials={quickContact.initials}
              color={quickContact.avatarColor}
              src={quickContact.avatarUrl}
              size="lg"
            />
            <h2 className="mt-3 text-lg font-extrabold">{quickContact.name}</h2>
            <p className="text-sm font-semibold text-primary">{quickContact.tag}</p>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2">
            {[
              {
                icon: ArrowUpRight,
                label: 'Voye',
                onClick: () => {
                  setQuickContact(null)
                  push('send-amount', { contact: quickContact })
                },
              },
              {
                icon: ArrowDownLeft,
                label: 'Mande',
                onClick: () => {
                  setQuickContact(null)
                  push('request-payment', {})
                },
              },
              {
                icon: Eye,
                label: 'Pwofil',
                onClick: () => {
                  setQuickContact(null)
                  push('contact-detail', { contact: quickContact })
                },
              },
            ].map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={a.onClick}
                className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card p-4 transition hover:bg-secondary active:scale-95"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <a.icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="text-xs font-bold">{a.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const fav = toggleFavorite(quickContact.id)
              showToast(fav ? 'Ajoute nan favori!' : 'Retire nan favori.', 'info')
              setQuickContact(null)
              bump((n) => n + 1)
            }}
            className="mt-4 w-full py-2 text-center text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            {quickContact.favorite ? 'Retire nan favori' : 'Ajoute nan favori'}
          </button>
        </Overlay>
      )}

      {/* Create contact sheet */}
      {createOpen && (
        <CreateContactSheet
          onClose={() => setCreateOpen(false)}
          onCreated={(c) => {
            addContact(c)
            setCreateOpen(false)
            bump((n) => n + 1)
            showToast(`${c.name} ajoute!`, 'success')
          }}
        />
      )}
    </div>
  )
}

// ============================================================ CREATE CONTACT SHEET
function CreateContactSheet({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (c: Contact) => void
}) {
  const [kind, setKind] = useState<KeyKind>('tag')
  const [name, setName] = useState('')
  const [keyValue, setKeyValue] = useState('')
  const [checkState, setCheckState] = useState<
    'idle' | 'checking' | 'ok' | 'not_found'
  >('idle')
  const [resolved, setResolved] = useState<Contact | null>(null)

  useEffect(() => {
    const v = keyValue.trim()
    if (!v || !name.trim()) {
      setCheckState('idle')
      setResolved(null)
      return
    }
    setCheckState('checking')
    const t = setTimeout(() => {
      void resolveRecipient(v.replace(/^@/, '')).then((r) => {
        if (r.status === 'ok') {
          setResolved(r.contact)
          setCheckState('ok')
        } else {
          setResolved(null)
          setCheckState('not_found')
        }
      })
    }, 500)
    return () => clearTimeout(t)
  }, [keyValue, name])

  const kindMeta: Record<KeyKind, { label: string; icon: typeof Mail }> = {
    tag: { label: 'Tag @', icon: AtSign },
    email: { label: 'Imèl', icon: Mail },
    phone: { label: 'Telefòn', icon: Phone },
  }

  const canSave =
    name.trim().length >= 2 && keyValue.trim().length >= 3 && checkState !== 'checking'

  const save = () => {
    onCreated({
      id: `man_${Date.now()}`,
      name: name.trim(),
      tag:
        resolved
          ? resolved.tag
          : kind === 'tag'
            ? `@${keyValue.replace(/^@/, '').toLowerCase()}`
            : `@${name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '')}`,
      phone: kind === 'phone' ? `+509 ${keyValue}` : resolved?.phone ?? '',
      avatarUrl: resolved?.avatarUrl,
      initials:
        (resolved?.name ?? name.trim())
          .split(' ')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase() || '?',
      avatarColor: resolved ? 'primary' : 'chart-4',
      favorite: false,
    })
  }

  return (
    <Overlay onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold">Nouvo kontak</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fèmen"
          className="flex size-9 items-center justify-center rounded-full bg-secondary"
        >
          <X className="size-4.5" />
        </button>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Antre non an ak yon kle (@tag, imèl oswa telefòn).
      </p>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-semibold">Non</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Non konplè"
          className="h-13 w-full rounded-2xl border border-border/70 bg-card px-4 font-medium outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12"
        />
      </label>

      <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
        {(Object.keys(kindMeta) as KeyKind[]).map((k) => {
          const Icon = kindMeta[k].icon
          return (
            <button
              key={k}
              type="button"
              onClick={() => {
                setKind(k)
                setCheckState('idle')
              }}
              className={cn(
                'flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                kind === k
                  ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              <Icon className="size-3.5" />
              {kindMeta[k].label}
            </button>
          )
        })}
      </div>

      <label
        className={cn(
          'mt-3 flex h-13 items-center gap-2 rounded-2xl border bg-card px-4 shadow-sm focus-within:ring-4',
          checkState === 'ok'
            ? 'border-success focus-within:border-success focus-within:ring-success/12'
            : checkState === 'not_found'
              ? 'border-destructive focus-within:border-destructive focus-within:ring-destructive/12'
              : 'border-border/70 focus-within:border-primary focus-within:ring-primary/12',
        )}
      >
        <input
          value={keyValue}
          onChange={(e) => {
            setKeyValue(kind === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 8) : e.target.value)
            setCheckState('idle')
          }}
          placeholder={
            kind === 'tag' ? '@non_itilizatè' : kind === 'email' ? 'ou@egzanp.com' : '3441 2288'
          }
          className="h-full w-full bg-transparent font-medium outline-none placeholder:text-muted-foreground/70"
        />
        {checkState === 'checking' ? (
          <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : checkState === 'ok' ? (
          <Check className="size-5 shrink-0 text-success" strokeWidth={3} />
        ) : checkState === 'not_found' ? (
          <X className="size-5 shrink-0 text-destructive" strokeWidth={3} />
        ) : null}
      </label>
      {checkState === 'ok' && (
        <p className="mt-2 text-xs font-semibold text-success">Kont piYès jwenn!</p>
      )}
      {checkState === 'not_found' && (
        <>
          <p className="mt-2 text-xs font-semibold text-destructive">
            Pa se yon itilizatè piYès — ou ka anrejistre l kanmèm pou voye ba li pita.
          </p>
          {/* Invitation SMS (port v0 — fallback web sms:) */}
          <a
            href={`sms:${kind === 'phone' ? keyValue : ''}?body=${encodeURIComponent(
              `Konekte sou piYès! Ou ka resevwa lajan ak tag @${name.trim().split(' ')[0].toLowerCase()} — https://piyes.ht`,
            )}`}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-secondary py-2.5 text-xs font-bold text-primary transition active:scale-[0.98]"
          >
            <MessageSquare className="size-3.5" />
            Envite l via SMS
          </a>
        </>
      )}

      <div className="pt-5">
        <PrimaryButton disabled={!canSave} onClick={save}>
          Enrejistre kontak la
        </PrimaryButton>
      </div>
    </Overlay>
  )
}

// ============================================================ SECTION
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="px-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="rounded-3xl border border-border/70 bg-card p-2 shadow-sm">
        {children}
      </div>
    </div>
  )
}

// ============================================================ CONTACT ROW
function ContactRow({
  contact,
  onClick,
  onToggleFav,
  hideFav,
}: {
  contact: Contact
  onClick: () => void
  onToggleFav?: () => void
  hideFav?: boolean
}) {
  return (
    <div className="flex w-full items-center">
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-secondary active:bg-muted"
      >
        <Avatar initials={contact.initials} color={contact.avatarColor} src={contact.avatarUrl} size="md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-bold leading-tight">{contact.name}</span>
          <span className="block truncate text-sm text-muted-foreground">{contact.tag}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
      </button>
      {/* Favori inline (port v0 toggle par ligne) */}
      {onToggleFav && !hideFav ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleFav()
          }}
          aria-label={contact.favorite ? 'Retire favori' : 'Ajoute favori'}
          className={cn(
            'mr-1 flex size-9 shrink-0 items-center justify-center rounded-full transition active:scale-90',
            contact.favorite ? 'text-accent' : 'text-muted-foreground/40 hover:text-accent',
          )}
        >
          <Star className={cn('size-4.5', contact.favorite && 'fill-accent')} strokeWidth={2} />
        </button>
      ) : null}
    </div>
  )
}

// ============================================================ OVERLAY
function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative max-h-[85%] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        {children}
      </div>
    </div>
  )
}