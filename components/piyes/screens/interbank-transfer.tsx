'use client'

import { useState } from 'react'
import { Landmark, ArrowRightLeft, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { bankOptions, linkedAccounts } from '@/lib/data/banks'
import { avatarBg } from '../tokens'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function InterbankTransferScreen() {
  const { push } = useNav()
  const [destId, setDestId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [amount, setAmount] = useState('')
  const dest = bankOptions.find((b) => b.id === destId)
  const value = Number(amount || '0')
  const canSend = !!dest && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Vireman bankè" subtitle="Yon lòt bank nan Haïti" />

      <div className="flex flex-1 flex-col px-6">
        <p className="text-sm font-semibold text-muted-foreground">Kote pou voye a?</p>
        <div className="no-scrollbar mt-3 flex flex-col gap-2.5 overflow-y-auto">
          {bankOptions.map((b) => {
            const on = destId === b.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setDestId(b.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition',
                  on ? 'bg-primary/6 ring-primary' : 'bg-card ring-border',
                )}
              >
                <span
                  className={cn(
                    'flex size-10 items-center justify-center rounded-xl text-xs font-extrabold',
                    avatarBg[b.logoColor] ?? avatarBg.primary,
                  )}
                >
                  {b.shortName}
                </span>
                <span className="flex-1 font-semibold">{b.name}</span>
                {on ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {dest ? (
          <label className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nòt (opsyonèl)"
              className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </label>
        ) : null}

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
            {[5000, 10000, 25000, 50000].map((q) => (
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
            disabled={!canSend}
            onClick={() => {
              if (!dest) return
              push('send-success', {
                contact: {
                  id: dest.id,
                  name: dest.name,
                  tag: dest.shortName,
                  phone: '',
                  initials: dest.shortName,
                  avatarColor: dest.logoColor,
                  favorite: false,
                },
                amount: value,
                note: note || 'Vireman bankè',
              })
            }}
          >
            <ArrowRightLeft className="size-5" strokeWidth={2.2} />
            Voye {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
