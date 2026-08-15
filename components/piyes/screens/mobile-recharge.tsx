'use client'

import { useState } from 'react'
import { Smartphone, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { serviceProviders } from '@/lib/data/services'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function MobileRechargeScreen() {
  const { payload, push } = useNav()
  const provider =
    serviceProviders.find((p) => p.id === payload.providerId) ?? serviceProviders[0]
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const value = Number(amount || '0')
  const canSend = phone.replace(/\s/g, '').length >= 8 && value > 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title={payload.title ?? 'Rechaj'} subtitle={provider.name} />

      <div className="flex flex-1 flex-col px-6">
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Smartphone className="size-5" strokeWidth={2.2} />
          </span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            placeholder="Nimewo telefòn"
            className="h-12 w-full bg-transparent text-base font-semibold outline-none placeholder:text-muted-foreground/70"
          />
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
            {[50, 100, 250, 500].map((q) => (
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
                contact: {
                  id: provider.id,
                  name: provider.name,
                  tag: provider.tag,
                  phone,
                  initials: provider.name.slice(0, 2).toUpperCase(),
                  avatarColor: provider.logoColor ?? 'primary',
                  favorite: false,
                },
                amount: value,
                note: `Rechaj ${phone}`,
              })
            }
          >
            <Check className="size-5" strokeWidth={2.6} />
            Peiye {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
