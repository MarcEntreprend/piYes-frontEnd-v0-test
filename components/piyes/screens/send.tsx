// components/piyes/screens/send.tsx

'use client'

import { useMemo, useState } from 'react'
import { AtSign, Search, QrCode, ChevronRight, Link2 } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { useNav } from '../navigation'
import { contacts } from '@/lib/data/contacts'
import { PasteLinkSheet } from '../paste-link-sheet'
import type { Contact } from '@/lib/types'
import { formatShortHTG } from '@/lib/format'

export function SendScreen() {
  const { push, back } = useNav()
  const [query, setQuery] = useState('')
  const [showPaste, setShowPaste] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return contacts
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q) ||
        c.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')),
    )
  }, [query])

  const looksLikeTag =
    query.trim().length > 1 &&
    !contacts.some((c) => c.name.toLowerCase().includes(query.toLowerCase()))

  const favorites = filtered.filter((c) => c.favorite)
  const others = filtered.filter((c) => !c.favorite)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Voye lajan" subtitle="Ak tag, nimewo oswa email" onBack={back} />

      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Search */}
          <section>
            <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
              <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="@tag, nimewo oswa non"
                className="h-14 w-full bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground/70"
                autoFocus
              />
            </div>
          </section>

          {/* Quick actions: QR & Paste */}
          <section className="space-y-2">
            <button
              type="button"
              onClick={() => push('scan')}
              className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition-colors hover:bg-secondary active:scale-[0.99]"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <QrCode className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-[15px] font-bold">Eskane yon QR kòd</span>
                <span className="block truncate text-sm text-muted-foreground">
                  Pi rapid pou peye an bòl
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>

            <button
              type="button"
              onClick={() => setShowPaste(true)}
              className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition-colors hover:bg-secondary active:scale-[0.99]"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Link2 className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-[15px] font-bold">Kole yon lyen peman</span>
                <span className="block truncate text-sm text-muted-foreground">
                  Peye avèk yon lyen piYès
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>
          </section>

          {/* Tag suggestion */}
          {looksLikeTag ? (
            <button
              type="button"
              onClick={() =>
                push('send-amount', {
                  contact: {
                    id: 'new',
                    name: query.startsWith('@') ? query : `@${query}`,
                    tag: query.startsWith('@') ? query : `@${query}`,
                    phone: '',
                    initials: query.replace('@', '').slice(0, 2).toUpperCase(),
                    avatarColor: 'primary',
                    favorite: false,
                  } satisfies Contact,
                })
              }
              className="flex w-full items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-3 text-left transition-colors hover:bg-primary/10"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <AtSign className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-[15px] font-bold">
                  Voye bay {query.startsWith('@') ? query : `@${query}`}
                </span>
                <span className="block truncate text-sm text-muted-foreground">Nouvo destinatè</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-primary" />
            </button>
          ) : null}

          {/* Favorites */}
          {favorites.length > 0 ? (
            <Section title="Favori">
              {favorites.map((c) => (
                <ContactRow
                  key={c.id}
                  contact={c}
                  onClick={() => push('send-amount', { contact: c })}
                />
              ))}
            </Section>
          ) : null}

          {/* All contacts */}
          {others.length > 0 ? (
            <Section title="Tout kontak">
              {others.map((c) => (
                <ContactRow
                  key={c.id}
                  contact={c}
                  onClick={() => push('send-amount', { contact: c })}
                />
              ))}
            </Section>
          ) : null}

          {/* Empty state */}
          {filtered.length === 0 && !looksLikeTag ? (
            <div className="mt-12 text-center text-muted-foreground">
              <p>Pa gen kontak ki koresponn.</p>
            </div>
          ) : null}
        </div>
      </div>

      {showPaste ? <PasteLinkSheet onClose={() => setShowPaste(false)} /> : null}
    </div>
  )
}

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

function ContactRow({ contact, onClick }: { contact: Contact; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-secondary active:bg-muted"
    >
      <Avatar
        initials={contact.initials}
        color={contact.avatarColor}
        src={contact.avatarUrl}
        size="md"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold leading-tight">{contact.name}</span>
        <span className="block truncate text-sm text-muted-foreground">{contact.tag}</span>
      </span>
      {contact.lastSentHTG ? (
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          Dènye: {formatShortHTG(contact.lastSentHTG)}
        </span>
      ) : null}
    </button>
  )
}