'use client'

import { useState } from 'react'
import { ArrowDownToLine, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { contacts } from '@/lib/data/contacts'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function RequestPaymentScreen() {
  const { push } = useNav()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const selected = contacts.find((c) => c.id === selectedId)
  const value = Number(amount || '0')
  const canSend = !!selected && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Mande lajan" subtitle="Chwazi moun nan ak montan an" />

      <div className="flex flex-1 flex-col px-6">
        <p className="text-sm font-semibold text-muted-foreground">Pou kimoun?</p>
        <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
          {contacts.map((c) => {
            const on = selectedId === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  'flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border-2 p-3 transition-all active:scale-95',
                  on ? 'border-primary bg-primary/6' : 'border-transparent bg-card',
                )}
              >
                <Avatar initials={c.initials} color={c.avatarColor} src={c.avatarUrl} size="md" />
                <span className="w-16 truncate text-center text-xs font-semibold">
                  {c.name.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>

        {selected ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-secondary p-3">
            <Avatar initials={selected.initials} color={selected.avatarColor} src={selected.avatarUrl} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold leading-tight">{selected.name}</p>
              <p className="truncate text-sm text-muted-foreground">{selected.tag}</p>
            </div>
          </div>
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
            {[500, 1000, 2500, 5000].map((q) => (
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
            onClick={() =>
              push('send-success', {
                contact: selected!,
                amount: value,
                note: 'Demann peman',
              })
            }
          >
            <ArrowDownToLine className="size-5" strokeWidth={2.2} />
            Mande {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
