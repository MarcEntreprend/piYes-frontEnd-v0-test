// components/piyes/paste-link-sheet.tsx

'use client'

import { useState } from 'react'
import { Clipboard, Link2, X, Check, Info } from 'lucide-react'
import { useNav } from './navigation'
import { copyText } from '@/lib/clipboard'
import type { Contact } from '@/lib/types'
import { contacts } from '@/lib/data/contacts'

const HINT_URL = 'https://piyes.ht/pay?amount=1000&to=@woodline&type=tag'

type ParsedLink =
  | { kind: 'pay'; contact: Contact; amount?: number; expiry?: string }
  | { kind: 'schedule'; token: string }
  | { kind: 'invalid' }

function buildContact(to: string, type?: string): Contact {
  const tag =
    type === 'tag' ? (to.startsWith('@') ? to : `@${to}`) : `@${to.replace(/^@/, '')}`
  const existing = contacts.find((c) => c.tag === tag)
  if (existing) return existing
  const label = to.replace(/^@/, '')
  return {
    id: `link_${label}`,
    name: label,
    tag,
    phone: type === 'phone' ? to : '',
    avatarColor: 'primary',
    initials: label.slice(0, 2).toUpperCase(),
    favorite: false,
  }
}

function parseLink(raw: string): ParsedLink {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return { kind: 'invalid' }
  }
  if (!url.hostname.includes('piyes.ht')) return { kind: 'invalid' }

  const token = url.searchParams.get('token')
  if (url.pathname.includes('/schedule') && token) {
    return { kind: 'schedule', token }
  }

  const to = url.searchParams.get('to') ?? url.searchParams.get('recipient') ?? undefined
  if (!to) return { kind: 'invalid' }

  const type = url.searchParams.get('type') ?? undefined
  const amountRaw = url.searchParams.get('amount')
  const amount = amountRaw ? Number(amountRaw) : undefined
  return {
    kind: 'pay',
    contact: buildContact(to, type),
    amount: amount && amount > 0 ? amount : undefined,
    expiry: url.searchParams.get('expiry') ?? undefined,
  }
}

export function PasteLinkSheet({ onClose }: { onClose: () => void }) {
  const { push } = useNav()
  const [link, setLink] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const analyze = () => {
    const parsed = parseLink(link)
    if (parsed.kind === 'invalid') {
      setError('Lyen an pa bon. Tcheke li e eseye ankò.')
      return
    }
    if (parsed.kind === 'pay' && parsed.expiry && new Date(parsed.expiry) < new Date()) {
      setError('Lyen an ekspire — mande yon nouvo lyen bay moun nan.')
      return
    }
    setError(null)
    if (parsed.kind === 'schedule') {
      onClose()
      push('scheduled-payments')
      return
    }
    onClose()
    push('send-amount', { contact: parsed.contact, amount: parsed.amount })
  }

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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Peye ak yon lyen</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-secondary transition hover:bg-muted active:scale-90"
          >
            <X className="size-4.5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Kopye yon lyen peman piYès epi kole l la. N ap jwenn moun nan, montan an ak tout
          enfòmasyon yo.
        </p>

        <div
          className={
            'mt-5 flex items-center gap-2.5 rounded-2xl border bg-card px-4 shadow-sm focus-within:ring-4 ' +
            (error
              ? 'border-destructive focus-within:ring-destructive/12'
              : 'border-border/70 focus-within:border-primary focus-within:ring-primary/12')
          }
        >
          <Clipboard className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          <input
            value={link}
            onChange={(e) => {
              setLink(e.target.value)
              setError(null)
            }}
            placeholder="https://piyes.ht/pay?…"
            className="h-12 w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
            autoFocus
          />
        </div>
        {error && <p className="mt-2 text-xs font-semibold text-destructive">{error}</p>}

        <button
          onClick={analyze}
          disabled={!link.trim()}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 active:scale-[0.97] disabled:opacity-40 disabled:shadow-none"
        >
          <Link2 className="size-5" strokeWidth={2.2} />
          Analize lyen an
        </button>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/6 p-4 text-primary">
          <Info className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0 flex-1 text-xs leading-relaxed">
            <p className="font-semibold">Egzanp lyen peman</p>
            <p className="mt-1 break-all font-mono text-[11px] opacity-90">{HINT_URL}</p>
          </div>
        </div>

        <button
          onClick={async () => {
            const ok = await copyText(link.trim() || HINT_URL)
            setCopied(ok)
            setTimeout(() => setCopied(false), 1600)
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card py-3 text-sm font-semibold shadow-sm transition hover:bg-secondary active:scale-[0.98]"
        >
          {copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}
          {copied ? 'Kopye' : 'Kopye lyen an'}
        </button>
      </div>
    </div>
  )
}