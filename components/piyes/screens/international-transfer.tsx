'use client'

import { useState } from 'react'
import { Globe, Check, ArrowRight } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const countries = [
  { id: 'US', label: 'Etazini (USA)' },
  { id: 'CA', label: 'Kanada' },
  { id: 'FR', label: 'Frans' },
  { id: 'DO', label: 'Dominikani' },
]

const methods = [
  { id: 'swift', label: 'SWIFT (bank)' },
  { id: 'ria', label: 'RIA' },
  { id: 'western-union', label: 'Western Union' },
]

export function InternationalTransferScreen() {
  const { push } = useNav()
  const [country, setCountry] = useState('US')
  const [method, setMethod] = useState('swift')
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const value = Number(amount || '0')
  const canSend = name.trim().length >= 2 && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Vireman entènasyonal" subtitle="Voye lajan aletranje" />

      <div className="flex flex-1 flex-col overflow-y-auto no-scrollbar px-6">
        <p className="text-sm font-semibold text-muted-foreground">Peyi destinasyon</p>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {countries.map((c) => {
            const on = country === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCountry(c.id)}
                className={cn(
                  'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-95',
                  on ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-secondary-foreground',
                )}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <p className="mt-5 text-sm font-semibold text-muted-foreground">Metòd</p>
        <div className="mt-2 flex flex-col gap-2.5">
          {methods.map((m) => {
            const on = method === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition',
                  on ? 'bg-primary/6 ring-primary' : 'bg-card ring-border',
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Globe className="size-5" strokeWidth={2.2} />
                </span>
                <span className="flex-1 font-semibold">{m.label}</span>
                {on ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        <Field
          className="mt-5"
          label="Non moun k ap resevwa a"
          placeholder="Non konplè"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="px-6 pb-4">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-sm font-semibold text-muted-foreground">Montan (HTG)</span>
          <span className="text-xs font-medium text-muted-foreground">
            {value > 0 ? `≈ ${formatShortHTG(value)}` : ''}
          </span>
        </div>
        <Keypad
          className="mb-3"
          onKey={(d) => setAmount((a) => (a.length < 8 ? (a === '0' ? d : a + d) : a))}
          onDelete={() => setAmount((a) => a.slice(0, -1))}
        />
        <PrimaryButton
          disabled={!canSend}
          onClick={() =>
            push('send-success', {
              contact: {
                id: `intl_${country}`,
                name,
                tag: `@${country.toLowerCase()}-${method}`,
                phone: '',
                initials: name.slice(0, 2).toUpperCase(),
                avatarColor: 'chart-2',
                favorite: false,
              },
              amount: value,
              note: `Vireman ${country} — ${method.toUpperCase()}`,
            })
          }
        >
          <ArrowRight className="size-5" strokeWidth={2.2} />
          Voye {value > 0 ? formatShortHTG(value) : ''}
        </PrimaryButton>
      </div>
    </div>
  )
}
