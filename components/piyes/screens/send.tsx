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
  const { push } = useNav()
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

  const looksLikeTag = query.trim().length > 1 && !contacts.some((c) => c.name.toLowerCase().includes(query.toLowerCase()))

  const favorites = filtered.filter((c) => c.favorite)
  const others = filtered.filter((c) => !c.favorite)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Voye lajan" subtitle="Ak tag, nimewo oswa email" />

      <div className="px-5 pt-1">
        <span className="flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
          <Search className="size-5 text-muted-foreground" strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="@tag, nimewo oswa non"
            className="h-14 w-full bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground/70"
            autoFocus
          />
        </span>

        <button
          type="button"
          onClick={() => push('scan')}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-primary/8 p-4 text-left transition-colors hover:bg-primary/12 active:scale-[0.99]"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <QrCode className="size-5" strokeWidth={2.2} />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">Eskane yon QR kòd</span>
            <span className="block text-sm text-muted-foreground">Pi rapid pou peye an bòl</span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={() => setShowPaste(true)}
          className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-primary/8 p-4 text-left transition-colors hover:bg-primary/12 active:scale-[0.99]"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Link2 className="size-5" strokeWidth={2.2} />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">Kole yon lyen peman</span>
            <span className="block text-sm text-muted-foreground">Peye avèk yon lyen piYès</span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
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
            className="mb-4 flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left ring-1 ring-primary/20 transition-colors hover:bg-secondary"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AtSign className="size-5" strokeWidth={2.2} />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-bold">
                Voye bay {query.startsWith('@') ? query : `@${query}`}
              </span>
              <span className="block text-sm text-muted-foreground">Nouvo destinatè</span>
            </span>
            <ChevronRight className="size-5 text-primary" />
          </button>
        ) : null}

        {favorites.length > 0 ? (
          <Section title="Favori">
            {favorites.map((c) => (
              <ContactRow key={c.id} contact={c} onClick={() => push('send-amount', { contact: c })} />
            ))}
          </Section>
        ) : null}

        {others.length > 0 ? (
          <Section title="Tout kontak">
            {others.map((c) => (
              <ContactRow key={c.id} contact={c} onClick={() => push('send-amount', { contact: c })} />
            ))}
          </Section>
        ) : null}

        {filtered.length === 0 && !looksLikeTag ? (
          <p className="mt-12 text-center text-muted-foreground">Pa gen kontak ki koresponn.</p>
        ) : null}
      </div>

      {showPaste ? <PasteLinkSheet onClose={() => setShowPaste(false)} /> : null}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-2">
      <p className="px-2 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="rounded-3xl bg-card p-2 shadow-sm ring-1 ring-border">{children}</div>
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
      <Avatar initials={contact.initials} color={contact.avatarColor} src={contact.avatarUrl} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold leading-tight">{contact.name}</span>
        <span className="block truncate text-sm text-muted-foreground">{contact.tag}</span>
      </span>
      {contact.lastSentHTG ? (
        <span className="text-xs font-medium text-muted-foreground">
          Dènye: {formatShortHTG(contact.lastSentHTG)}
        </span>
      ) : null}
    </button>
  )
}
