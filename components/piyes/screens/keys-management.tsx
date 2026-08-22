'use client'

import { useState } from 'react'
import { KeyRound, Plus, Copy, Check, Eye, EyeOff, ShieldCheck, Ban } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { apiKeys } from '@/lib/data/openbanking'
import { mockApiKeyCreated } from '@/data'
import { cn } from '@/lib/utils'

export function KeysManagementScreen() {
  const { back } = useNav()
  const [keys, setKeys] = useState(apiKeys)
  const [revealed, setRevealed] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [showNewKey, setShowNewKey] = useState(false)
  // DELETE /obp/v3.1.0/keys/{id} — two-tap confirmation.
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null)

  const copy = (id: string) => {
    setCopied(id)
    setTimeout(() => setCopied(null), 1600)
  }

  const revoke = (id: string) => {
    if (confirmRevoke !== id) {
      setConfirmRevoke(id)
      setTimeout(() => setConfirmRevoke((c) => (c === id ? null : c)), 2500)
      return
    }
    setKeys((ks) => ks.map((k) => (k.id === id ? { ...k, status: 'REVOKED' as const } : k)))
    setConfirmRevoke(null)
  }

  if (showNewKey) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Kle API nouvo" />
        <div className="flex flex-1 flex-col px-6">
          <div className="flex items-start gap-3 rounded-2xl bg-success/10 p-4 text-success">
            <ShieldCheck className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm font-semibold">
              Kle sa a pa p janm montre ankò. Kopye l kounye a epi sere l byen.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-secondary p-4">
            <span className="break-all font-mono text-sm font-semibold">{mockApiKeyCreated.apiKey}</span>
            <button
              type="button"
              onClick={() => copy(mockApiKeyCreated.id)}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
            >
              {copied === mockApiKeyCreated.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied === mockApiKeyCreated.id ? 'Kopye' : 'Kopye'}
            </button>
          </div>
          <div className="mt-auto pb-8">
            <PrimaryButton onClick={back}>Fèmen</PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kle API"
        right={
          <button
            type="button"
            onClick={() => setShowNewKey(true)}
            aria-label="Nouvo kle API"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90"
          >
            <Plus className="size-6" strokeWidth={2.4} />
          </button>
        }
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm text-muted-foreground">
          Kle yo sèvi pou konekte aplikasyon ou yo ak API piYès (Open Banking).
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {keys.map((k) => (
            <div key={k.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <KeyRound className="size-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold leading-tight">{k.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Kreye {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(k.createdAt))}
                    {k.lastUsedAt
                      ? ` · itilize ${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(k.lastUsedAt))}`
                      : ''}
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    k.status === 'ACTIVE' ? 'bg-success/12 text-success' : 'bg-destructive/12 text-destructive',
                  )}
                >
                  {k.status === 'ACTIVE' ? 'Aktif' : 'Revoke'}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                {k.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    onClick={() => revoke(k.id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95',
                      confirmRevoke === k.id
                        ? 'bg-destructive text-white'
                        : 'bg-destructive/10 text-destructive',
                    )}
                  >
                    <Ban className="size-3.5" />
                    {confirmRevoke === k.id ? 'Konfime?' : 'Revoke'}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setRevealed(revealed === k.id ? null : k.id)}
                  className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
                >
                  {revealed === k.id ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  {revealed === k.id ? 'Kache' : 'Wè'}
                </button>
                <button
                  type="button"
                  onClick={() => copy(k.id)}
                  className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
                >
                  {copied === k.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied === k.id ? 'Kopye' : 'Kopye'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
