'use client'

import { useState } from 'react'
import {
  Landmark,
  ChevronRight,
  ArrowLeft,
  Wallet,
  KeyRound,
  ShieldCheck,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Check,
  Ban,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { copyText } from '@/lib/clipboard'
import { obpBanks, obpPublicAccounts, obpTransactions, apiKeys } from '@/lib/data/openbanking'
import { mockApiKeyCreated } from '@/data'
import { formatShortHTG } from '@/lib/format'
import type { ApiKey, ObpBank } from '@/lib/types'
import { cn } from '@/lib/utils'

type Step =
  | { level: 'banks' }
  | { level: 'accounts'; bank: ObpBank }
  | { level: 'transactions'; bankId: string; accountId: string; label: string; number: string }

export function OpenBankingScreen() {
  const { push } = useNav()
  const { showToast } = useToast()
  const [step, setStep] = useState<Step>({ level: 'banks' })

  // API keys -?" POST/GET/DELETE /obp/v3.1.0/keys
  const [keys, setKeys] = useState<ApiKey[]>(apiKeys)
  const [showNewKey, setShowNewKey] = useState(false)
  const [revealed, setRevealed] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null)

  const copy = async (text: string, id: string) => {
    const ok = await copyText(text)
    setCopied(ok ? id : null)
    showToast(ok ? 'Kopye!' : 'Kopi pa reyisi.', ok ? 'success' : 'error')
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

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Open Banking" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Intro */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-primary/6 p-4 text-primary">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <p className="text-xs leading-relaxed font-medium">
            API piblik OBP v3.1.0 -?" aksè ak kle <span className="font-mono font-bold">X-API-Key</span>.
            Banke yo ak kont piblik yo anba a se sa yon aplikasyon twazyèm ka wè.
          </p>
        </div>

        {/* ------------------------------------------------ API keys */}
        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-base font-bold">Kle API ({keys.length})</h2>
          <button
            type="button"
            onClick={() => setShowNewKey(true)}
            aria-label="Nouvo kle API"
            className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition active:scale-95"
          >
            <Plus className="size-3.5" />
            Nouvo
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-3">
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
                  onClick={() => copy(mockApiKeyCreated.apiKey, k.id)}
                  className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
                >
                  {copied === k.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied === k.id ? 'Kopye' : 'Kopye'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* New key created -?" shown once */}
        {showNewKey ? (
          <div className="mt-3 rounded-2xl bg-success/8 p-4 ring-1 ring-success/25">
            <p className="text-sm font-bold text-success">Kle kreye -?" kopye l kounye a, li pa p parèt ankò.</p>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-secondary p-3">
              <span className="break-all font-mono text-xs font-semibold">{mockApiKeyCreated.apiKey}</span>
              <button
                type="button"
                onClick={() => copy(mockApiKeyCreated.apiKey, 'new')}
                className="flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
              >
                {copied === 'new' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied === 'new' ? 'Kopye!' : 'Kopye'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowNewKey(false)}
              className="mt-2 w-full py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Fèmen
            </button>
          </div>
        ) : null}

        {/* --------------------------------------------- OBP explorer */}
        {/* Breadcrumb / back */}
        {step.level !== 'banks' ? (
          <button
            type="button"
            onClick={() =>
              setStep(
                step.level === 'transactions'
                  ? { level: 'accounts', bank: obpBanks.find((b) => b.id === step.bankId)! }
                  : { level: 'banks' },
              )
            }
            className="mt-6 flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" />
            Retounen
          </button>
        ) : (
          <h2 className="mt-6 text-base font-bold">Banke ({obpBanks.length})</h2>
        )}

        {/* Banks */}
        {step.level === 'banks' ? (
          <>
            <div className="mt-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {obpBanks.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setStep({ level: 'accounts', bank: b })}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                  style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Landmark className="size-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold leading-tight">{b.full_name}</span>
                    <span className="block font-mono text-xs text-muted-foreground">{b.id}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>

            <h2 className="mt-6 text-base font-bold">Kont piblik ({obpPublicAccounts.length})</h2>
            <div className="mt-3 flex flex-col gap-3">
              {obpPublicAccounts.map((a) => {
                const bank = obpBanks.find((b) => b.id === a.bank_id)
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setStep({
                        level: 'transactions',
                        bankId: a.bank_id,
                        accountId: a.id,
                        label: a.label,
                        number: a.number,
                      })
                    }
                    className="rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                        <Wallet className="size-5" strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold leading-tight">{a.label}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {bank?.short_name} · {a.number}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-extrabold tabular-nums">
                        {formatShortHTG(Number(a.balance.amount))}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        ) : null}

        {/* Accounts of a bank */}
        {step.level === 'accounts' ? (
          <>
            <h2 className="mt-4 text-base font-bold">{step.bank.full_name}</h2>
            <p className="font-mono text-xs text-muted-foreground">/obp/v3.1.0/accounts/public</p>
            <div className="mt-3 flex flex-col gap-3">
              {obpPublicAccounts
                .filter((a) => a.bank_id === step.bank.id)
                .map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setStep({
                        level: 'transactions',
                        bankId: step.bank.id,
                        accountId: a.id,
                        label: a.label,
                        number: a.number,
                      })
                    }
                    className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Wallet className="size-5" strokeWidth={2.2} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold leading-tight">{a.label}</span>
                      <span className="block font-mono text-xs text-muted-foreground">{a.number}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-extrabold tabular-nums">
                        {formatShortHTG(Number(a.balance.amount))}
                      </span>
                      <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                    </span>
                  </button>
                ))}
              {obpPublicAccounts.filter((a) => a.bank_id === step.bank.id).length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Pa gen kont piblik nan banke sa a.
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        {/* Transactions of an account */}
        {step.level === 'transactions' ? (
          <>
            <h2 className="mt-4 truncate text-base font-bold">{step.label}</h2>
            <p className="truncate font-mono text-xs text-muted-foreground">
              /{step.bankId}/{step.accountId}/observer/transactions
            </p>
            <div className="mt-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {obpTransactions
                .filter((t) => t.account_id === step.accountId)
                .map((t, i) => {
                  const amount = Number(t.amount.amount)
                  const credit = amount >= 0
                  return (
                    <div
                      key={t.id}
                      className="flex items-center gap-3 px-4 py-3.5"
                      style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                    >
                      <span
                        className={
                          credit
                            ? 'flex size-9 shrink-0 items-center justify-center rounded-full bg-success/12 text-sm font-extrabold text-success'
                            : 'flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive/12 text-sm font-extrabold text-destructive'
                        }
                      >
                        {credit ? '+' : '−'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold leading-tight">
                          {t.description ?? t.counterparty?.name ?? 'Tranzaksyon'}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(
                            new Date(t.completed),
                          )}
                          {t.counterparty?.name ? ` · ${t.counterparty.name}` : ''}
                        </span>
                      </span>
                      <span
                        className={
                          credit
                            ? 'shrink-0 text-sm font-extrabold tabular-nums text-success'
                            : 'shrink-0 text-sm font-extrabold tabular-nums'
                        }
                      >
                        {credit ? '+' : ''}
                        {new Intl.NumberFormat('fr-FR').format(Math.abs(amount))} HTG
                      </span>
                    </div>
                  )
                })}
              {obpTransactions.filter((t) => t.account_id === step.accountId).length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Pa gen tranzaksyon.</p>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
