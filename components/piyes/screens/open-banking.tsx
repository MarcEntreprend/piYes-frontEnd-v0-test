'use client'

import { useState } from 'react'
import {
  Landmark,
  ChevronRight,
  ArrowLeft,
  Wallet,
  KeyRound,
  ShieldCheck,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { obpBanks, obpPublicAccounts, obpTransactions } from '@/lib/data/openbanking'
import { formatShortHTG } from '@/lib/format'
import type { ObpBank } from '@/lib/types'

type Step =
  | { level: 'banks' }
  | { level: 'accounts'; bank: ObpBank }
  | { level: 'transactions'; bankId: string; accountId: string; label: string; number: string }

export function OpenBankingScreen() {
  const { push } = useNav()
  const [step, setStep] = useState<Step>({ level: 'banks' })

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Open Banking"
        right={
          <button
            type="button"
            onClick={() => push('keys-management')}
            aria-label="Kle API"
            className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
          >
            <KeyRound className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Intro */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-primary/6 p-4 text-primary">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <p className="text-xs leading-relaxed font-medium">
            API piblik OBP v3.1.0 — aksè ak kle <span className="font-mono font-bold">X-API-Key</span>.
            Banke yo ak kont piblik yo anba a se sa yon aplikasyon twazyèm ka wè.
          </p>
        </div>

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
            className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" />
            Retounen
          </button>
        ) : null}

        {/* Banks */}
        {step.level === 'banks' ? (
          <>
            <h2 className="mt-4 text-base font-bold">Banke ({obpBanks.length})</h2>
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
