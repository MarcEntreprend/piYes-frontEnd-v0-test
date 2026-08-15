'use client'

import { useState } from 'react'
import { Eye, CreditCard, AtSign, Phone, Megaphone, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { mockPrivacySettings } from '@/data'
import { cn } from '@/lib/utils'

type Setting = {
  key: keyof typeof mockPrivacySettings
  label: string
  hint: string
  Icon: typeof Eye
}

const settings: Setting[] = [
  {
    key: 'showBalance',
    label: 'Montre balans mwen',
    hint: 'Wè balans la san bloke sou akèy la',
    Icon: Eye,
  },
  {
    key: 'showTransactionDetails',
    label: 'Detay tranzaksyon yo',
    hint: 'Afiche ti detay yo nan lis la',
    Icon: CreditCard,
  },
  {
    key: 'allowTagSearch',
    label: 'Chèchab pa tag',
    hint: 'Pèmèt moun jwenn ou ak @tag ou',
    Icon: AtSign,
  },
  {
    key: 'allowPhoneSearch',
    label: 'Chèchab pa telefòn',
    hint: 'Pèmèt moun jwenn ou ak nimewo ou',
    Icon: Phone,
  },
  {
    key: 'receivePromotions',
    label: 'Resevwa pwomosyon',
    hint: 'Ofr ak bonis soti nan piYès',
    Icon: Megaphone,
  },
]

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors',
        on ? 'bg-primary' : 'bg-input',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 size-6 rounded-full bg-white shadow transition-transform',
          on ? 'translate-x-5.5' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

export function PrivacySettingsScreen() {
  const { back } = useNav()
  const [values, setValues] = useState({ ...mockPrivacySettings })
  const [saved, setSaved] = useState(false)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Vi prive" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm text-muted-foreground">
          Kontwole kisa lòt moun ka wè sou kont ou. Chanjman yo aplike imedyatman.
        </p>

        <div className="mt-5 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {settings.map((s, i) => {
            const Icon = s.Icon
            return (
              <div
                key={s.key}
                className="flex items-center gap-3 px-4 py-3.5"
                style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon className="size-4.5" strokeWidth={2.1} />
                </span>
                <div className="flex-1">
                  <p className="font-semibold leading-tight">{s.label}</p>
                  <p className="text-xs text-muted-foreground">{s.hint}</p>
                </div>
                <Toggle
                  on={values[s.key]}
                  onToggle={() => {
                    setValues((v) => ({ ...v, [s.key]: !v[s.key] }))
                    setSaved(false)
                  }}
                />
              </div>
            )
          })}
        </div>

        {saved ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-success/10 px-4 py-3 text-sm font-semibold text-success">
            <Check className="size-4" strokeWidth={2.6} />
            Paramèt yo anrejistre.
          </div>
        ) : null}
      </div>

      <div className="px-6 pb-8">
        <button
          onClick={() => {
            setSaved(true)
            setTimeout(back, 700)
          }}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 active:scale-[0.97]"
        >
          Anrejistre
        </button>
      </div>
    </div>
  )
}
