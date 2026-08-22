'use client'

import { useMemo, useState } from 'react'
import { Search, ChevronRight, UserPlus } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { useNav } from '../navigation'
import { contacts } from '@/lib/data/contacts'
import { incomingFriendshipRequests } from '@/lib/data/friendship'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function ContactsScreen() {
  const { push } = useNav()
  const [query, setQuery] = useState('')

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

  const favorites = filtered.filter((c) => c.favorite)
  const others = filtered.filter((c) => !c.favorite)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kontak"
        right={
          <button
            type="button"
            onClick={() => push('send')}
            aria-label="Nouvo kontak"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90"
          >
            <UserPlus className="size-5" strokeWidth={2.4} />
          </button>
        }
      />

      {/* Friendship requests */}
      {incomingFriendshipRequests.length > 0 ? (
        <div className="px-5">
          <div className="rounded-2xl bg-accent/8 px-4 py-3 ring-1 ring-accent/20">
            <p className="text-sm font-bold text-accent">
              {incomingFriendshipRequests.length} demann zanmi
            </p>
            <p className="text-xs text-muted-foreground">
              {incomingFriendshipRequests.map((r) => r.from.name).join(', ')}
            </p>
          </div>
        </div>
      ) : null}

      {/* Search */}
      <div className="px-5 pt-4">
        <span className="flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
          <Search className="size-5 text-muted-foreground" strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chèche yon kontak"
            className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
          />
        </span>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-8 pt-3">
        {favorites.length > 0 ? (
          <Section title="Favori">
            {favorites.map((c) => (
              <ContactRow
                key={c.id}
                contact={c}
                onClick={() => push('contact-detail', { contact: c })}
              />
            ))}
          </Section>
        ) : null}
        {others.length > 0 ? (
          <Section title="Tout kontak">
            {others.map((c) => (
              <ContactRow
                key={c.id}
                contact={c}
                onClick={() => push('contact-detail', { contact: c })}
              />
            ))}
          </Section>
        ) : null}
        {filtered.length === 0 ? (
          <p className="mt-12 text-center text-muted-foreground">Pa gen kontak ki koresponn.</p>
        ) : null}
      </div>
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

function ContactRow({
  contact,
  onClick,
}: {
  contact: (typeof contacts)[number]
  onClick: () => void
}) {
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
      <ChevronRight className="size-5 text-muted-foreground" />
    </button>
  )
}
