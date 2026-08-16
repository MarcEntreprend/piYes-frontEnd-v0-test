'use client'

import { useState } from 'react'
import { Landmark, Smartphone, Check, ArrowUpFromLine } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { linkedAccounts } from '@/lib/data/banks'
import { avatarBg } from '../tokens'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function WithdrawScreen() {
  const { push } = useNav()
  const [accountId, setAccountId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const account = linkedAccounts.find((a) => a.id === accountId)
  const value = Number(amount || '0')
  const canContinue = !!account && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Retire lajan" subtitle="Voye lajan sou yon kont bank" />

      <div className="flex flex-1 flex-col px-6">
        <p className="text-sm font-semibold text-muted-foreground">Kote pou voye a?</p>
        <div className="no-scrollbar mt-3 flex flex-col gap-2.5 overflow-y-auto">
          {linkedAccounts
            .filter((a) => a.kind === 'bank')
            .map((a) => {
              const on = accountId === a.id
              const Icon = a.kind === 'moncash' ? Smartphone : Landmark
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAccountId(a.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition',
                    on ? 'bg-primary/6 ring-primary' : 'bg-card ring-border',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-10 items-center justify-center rounded-xl',
                      avatarBg[a.logoColor] ?? avatarBg.primary,
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2.2} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold leading-tight">{a.name}</span>
                    <span className="block text-xs text-muted-foreground">{a.masked}</span>
                  </span>
                  {on ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              )
            })}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center">
          <p
            className={cn(
              'text-5xl font-extrabold tabular-nums transition-colors',
              value === 0 ? 'text-muted-foreground/40' : 'text-foreground',
            )}
          >
            {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {[1000, 2500, 5000, 10000].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setAmount(String(q))}
                className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted active:scale-95"
              >
                {new Intl.NumberFormat('fr-FR').format(q)}
              </button>
            ))}
          </div>
        </div>

        <div className="pb-4">
          <Keypad
            className="mb-3"
            onKey={(d) => setAmount((a) => (a.length < 7 ? (a === '0' ? d : a + d) : a))}
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton
            disabled={!canContinue}
            onClick={() => {
              if (!account) return
              push('send-success', {
                contact: {
                  id: account.id,
                  name: account.name,
                  tag: account.masked,
                  phone: '',
                  initials: account.shortName,
                  avatarColor: account.logoColor,
                  favorite: false,
                },
                amount: value,
                note: 'Retrè lajan',
              })
            }}
          >
            <ArrowUpFromLine className="size-5" strokeWidth={2.2} />
            Retire {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
