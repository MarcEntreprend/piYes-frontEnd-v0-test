'use client'

import { useState } from 'react'
import { CalendarClock, Check, AtSign } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const frequencies = [
  { id: 'once', label: 'Yon fwa' },
  { id: 'weekly', label: 'Chak semèn' },
  { id: 'monthly', label: 'Chak mwa' },
] as const

export function SchedulerCreateScreen() {
  const { back, payload } = useNav()
  const [title, setTitle] = useState(payload.title ?? '')
  const [counterparty, setCounterparty] = useState('@')
  const [frequency, setFrequency] = useState<(typeof frequencies)[number]['id']>('monthly')
  const [amount, setAmount] = useState('')
  const value = Number(amount || '0')
  const canCreate = title.trim().length > 0 && counterparty.length > 1 && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Planifye yon peman" />

      <div className="flex flex-1 flex-col px-6">
        <Field
          label="Tit"
          icon={CalendarClock}
          placeholder="Lwaye, faktirè..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="mt-4">
          <Field
            label="Resevwa lajan (tag)"
            icon={AtSign}
            placeholder="@kontak"
            value={counterparty}
            onChange={(e) => setCounterparty(e.target.value.startsWith('@') ? e.target.value : `@${e.target.value}`)}
          />
        </div>

        <p className="mb-2 mt-5 px-1 text-sm font-semibold text-muted-foreground">Repetisyon</p>
        <div className="flex gap-2">
          {frequencies.map((f) => {
            const on = frequency === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFrequency(f.id)}
                className={cn(
                  'flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all active:scale-95',
                  on ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-secondary-foreground',
                )}
              >
                {f.label}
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
        </div>

        <div className="pb-4">
          <Keypad
            className="mb-3"
            onKey={(d) => setAmount((a) => (a.length < 7 ? (a === '0' ? d : a + d) : a))}
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton
            disabled={!canCreate}
            onClick={() => {
              back()
            }}
          >
            <Check className="size-5" strokeWidth={2.6} />
            Planifye {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
