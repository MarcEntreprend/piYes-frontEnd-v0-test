// components\piyes\screens\wallet.tsx
'use client'

import { Plus, ArrowDownToLine, ArrowUpFromLine, ChevronRight, Landmark, Smartphone, ArrowLeftRight, CalendarClock, CreditCard, Calculator } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { useNav } from '../navigation'
import { linkedAccounts } from '@/lib/data/banks'
import { currentUser } from '@/lib/data/user'
import { formatShortHTG } from '@/lib/format'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'
import { useScrollRestore } from '@/lib/scroll-restore'
import type { LinkedAccount } from '@/lib/types'

export function WalletScreen() {
  const { push } = useNav()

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

        <div className="mt-3 flex flex-col gap-3">
          {linkedAccounts.map((acc) => (
            <AccountCard key={acc.id} account={acc} />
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
    </div>
  )
}

function AccountCard({ account }: { account: LinkedAccount }) {
  const { push } = useNav()
  const Icon = account.kind === 'moncash' ? Smartphone : Landmark
  return (
    <button
      onClick={() => push('bank-history', { accountId: account.id })}
      className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
    >
      <span
        className={cn(
          'flex size-11 items-center justify-center rounded-xl',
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
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums">{formatShortHTG(account.balanceHTG)}</p>
          <ChevronRight className="ml-auto size-4 text-muted-foreground" />
        </div>
      ) : (
        <ChevronRight className="size-4 text-muted-foreground" />
      )}
    </button>
  )
}
