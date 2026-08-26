// components\piyes\screens\wallet.tsx
'use client'

import { useState } from 'react'
import { Plus, ArrowDownToLine, ArrowUpFromLine, ChevronRight, Landmark, Smartphone, ArrowLeftRight, CalendarClock, CreditCard, Calculator, Settings2, Unlink, X } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { linkedAccounts } from '@/lib/data/banks'
import { currentUser } from '@/lib/data/user'
import { formatShortHTG } from '@/lib/format'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'
import { useScrollRestore } from '@/lib/scroll-restore'
import type { LinkedAccount } from '@/lib/types'

export function WalletScreen() {
  const { push } = useNav()
  const { showToast } = useToast()
  // bump local pour refléter la déliaison (store mutable)
  const [, setVersion] = useState(0)
  const [manageTarget, setManageTarget] = useState<LinkedAccount | null>(null)

  const totalLinked = linkedAccounts.reduce((s, a) => s + (a.balanceHTG ?? 0), 0)

  const unlinkAccount = (acc: LinkedAccount) => {
    const idx = linkedAccounts.findIndex((a) => a.id === acc.id)
    if (idx >= 0) linkedAccounts.splice(idx, 1)
    setManageTarget(null)
    setVersion((v) => v + 1)
    showToast(`${acc.name} dekonekte.`, 'success')
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      <div ref={useScrollRestore('wallet')} className="no-scrollbar flex-1 overflow-y-auto px-6 pb-28 pt-2">
        <h1 className="text-2xl font-extrabold tracking-tight">Bous mwen</h1>

        {/* piYès balance card */}
        <div className="mt-5 overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-xl shadow-primary/25">
          <p className="text-sm font-medium text-primary-foreground/70">Balans piYès</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">
            {formatShortHTG(currentUser.balanceHTG)}
          </p>
          <div className="mt-5 flex gap-3">
            <button
              onClick={() => push('deposit')}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-foreground py-3 text-sm font-bold text-primary transition active:scale-[0.97]"
            >
              <ArrowDownToLine className="size-4" />
              Depoze
            </button>
            <button
              onClick={() => push('withdraw')}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-foreground/15 py-3 text-sm font-bold transition active:scale-[0.97]"
            >
              <ArrowUpFromLine className="size-4" />
              Retire
            </button>
          </div>
        </div>

        {/* Linked accounts */}
        <div className="mt-7 flex items-center justify-between">
          <h2 className="text-base font-bold">Kont ki konekte</h2>
          <button
            onClick={() => push('add-bank')}
            className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition active:scale-95"
          >
            <Plus className="size-3.5" />
            Ajoute
          </button>
        </div>

        {/* Répartition % (port v0 « Toutes les banques ») */}
        <div className="mt-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex h-2 overflow-hidden rounded-full bg-secondary">
            {linkedAccounts.map((acc, i) => (
              <div
                key={acc.id}
                style={{
                  width: `${totalLinked ? Math.max((acc.balanceHTG ?? 0) / totalLinked * 100, 3) : 0}%`,
                }}
                className={cn(
                  i % 5 === 0 && 'bg-chart-1',
                  i % 5 === 1 && 'bg-chart-2',
                  i % 5 === 2 && 'bg-chart-3',
                  i % 5 === 3 && 'bg-chart-4',
                  i % 5 === 4 && 'bg-chart-5',
                )}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Repartisyon balans kont liye yo ·{' '}
            <span className="font-bold text-foreground">{formatShortHTG(totalLinked)}</span>
          </p>
        </div>

        <div className="mt-3 flex flex-col gap-3">
          {linkedAccounts.map((acc) => (
            <AccountCard key={acc.id} account={acc} onManage={() => setManageTarget(acc)} />
          ))}
        </div>

        {/* Virements & paiements */}
        <div className="mt-7 flex items-center justify-between">
          <h2 className="text-base font-bold">Vireman ak peman</h2>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { key: 'bank', label: 'Antre bank', icon: ArrowLeftRight, screen: 'interbank-transfer' as const },
            { key: 'plan', label: 'Planifye', icon: CalendarClock, screen: 'scheduled-payments' as const },
            { key: 'request', label: 'Mande', icon: ArrowDownToLine, screen: 'request-payment' as const },
            { key: 'cards', label: 'Kat mwen', icon: CreditCard, screen: 'cards-hub' as const },
            { key: 'tools', label: 'Zouti', icon: Calculator, screen: 'financial-tools' as const },
          ].map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => push(a.screen)}
              className="flex flex-col items-center gap-2 rounded-2xl py-3 transition-transform active:scale-95"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors hover:bg-primary/10">
                <a.icon className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-center text-xs font-semibold">{a.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => push('add-bank')}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
        >
          <Plus className="size-4" />
          Konekte yon lòt bank oswa MonCash
        </button>
      </div>

      {/* Manage / unlink modal */}
      {manageTarget ? (
        <UnlinkModal
          account={manageTarget}
          onClose={() => setManageTarget(null)}
          onConfirm={() => unlinkAccount(manageTarget)}
        />
      ) : null}
    </div>
  )
}

function AccountCard({
  account,
  onManage,
}: {
  account: LinkedAccount
  onManage: () => void
}) {
  const { push } = useNav()
  const Icon = account.kind === 'moncash' ? Smartphone : Landmark
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
      <button
        onClick={() => push('bank-history', { accountId: account.id })}
        className="flex min-w-0 flex-1 items-center gap-3 text-left transition active:scale-[0.98]"
      >
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-xl',
            avatarBg[account.logoColor] ?? avatarBg.primary,
          )}
        >
          <Icon className="size-5" strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-bold leading-tight">{account.name}</p>
            {account.primary ? (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                Prensipal
              </span>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">{account.masked}</p>
        </div>
        {account.balanceHTG != null ? (
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold tabular-nums">{formatShortHTG(account.balanceHTG)}</p>
            <ChevronRight className="ml-auto size-4 text-muted-foreground" />
          </div>
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      {/* Gérer (déliaison) — port v0 « Gérer mes banques » */}
      <button
        type="button"
        onClick={onManage}
        aria-label="Jere kont sa a"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition active:scale-90 hover:text-foreground"
      >
        <Settings2 className="size-4" />
      </button>
    </div>
  )
}

// ============================================================ MANAGE / UNLINK MODAL
function UnlinkModal({
  account,
  onClose,
  onConfirm,
}: {
  account: LinkedAccount
  onClose: () => void
  onConfirm: () => void
}) {
  const Icon = account.kind === 'moncash' ? Smartphone : Landmark
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fèmen"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-secondary transition active:scale-90"
        >
          <X className="size-4" />
        </button>
        <div className="flex flex-col items-center pt-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
            <Unlink className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-extrabold">Dekonekte {account.name}?</h2>
          <p className="mt-1 max-w-72 text-sm leading-relaxed text-muted-foreground">
            Ou pap ka wè balans ni vireman dirèkteman soti nan kont sa a. Istorik ou yo ap
            rete disponib.
          </p>
          <div className="mt-5 w-full rounded-2xl bg-secondary px-4 py-3 text-left">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Icon className="size-4" /> {account.name} · {account.masked}
            </p>
            {account.balanceHTG != null ? (
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                Balans: {formatShortHTG(account.balanceHTG)}
              </p>
            ) : null}
          </div>
          <div className="mt-6 flex w-full flex-col gap-2">
            <button
              type="button"
              onClick={onConfirm}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-destructive text-base font-bold text-white shadow-lg shadow-destructive/25 transition-all active:scale-[0.97]"
            >
              <Unlink className="size-4.5" />
              Wi, dekonekte kont lan
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-secondary text-base font-bold transition-all active:scale-[0.97]"
            >
              Anile
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
