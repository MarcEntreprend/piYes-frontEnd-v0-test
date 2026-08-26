// components/piyes/screens/plans.tsx

'use client'

import { useState } from 'react'
import { Check, HelpCircle, ShieldCheck } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { mockPlans, type Plan } from '@/data'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function PlansScreen() {
  const { back, reset } = useNav()
  const { showToast } = useToast()
  const [selected, setSelected] = useState<Plan['id']>('mid')
  const [subscribed, setSubscribed] = useState<Plan['id'] | null>('basic')
  const [showPin, setShowPin] = useState(false)

  const plan = mockPlans.find((p) => p.id === selected)!
  const isCurrent = subscribed === selected

  const subscribe = () => {
    setShowPin(false)
    setSubscribed(selected)
    showToast(`Abònman ${plan.name} aktif!`, 'success')
    setTimeout(() => reset('home'), 800)
  }

  const onSubscribe = () => {
    if (selected === 'basic') {
      showToast('Basic se plan defo ou — ou deja gen l.', 'info')
      return
    }
    setShowPin(true)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Club piYès"
        subtitle="Chwazi plan ou"
        onBack={back}
        right={
          <button
            type="button"
            onClick={() => pushHelp()}
            aria-label="Èd"
            className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
          >
            <HelpCircle className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Info note */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/6 p-4 text-primary">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p className="text-xs leading-relaxed font-medium">
              Chanje plan nenpòt lè. Abònman an peye chak mwa depi bous piYès ou.
            </p>
          </div>

          {/* Plans list */}
          <div className="space-y-3">
            {mockPlans.map((p) => {
              const on = selected === p.id
              const isCurrent = subscribed === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p.id)}
                  className={cn(
                    'relative w-full rounded-3xl border-2 bg-card p-5 text-left transition-all active:scale-[0.98]',
                    on ? 'border-primary shadow-sm shadow-primary/10' : 'border-border/70',
                  )}
                  style={{ opacity: on || !subscribed || subscribed === p.id ? 1 : undefined }}
                >
                  {p.popular && (
                    <span className="absolute -top-2.5 right-5 rounded-full bg-accent px-3 py-1 text-[10px] font-black uppercase tracking-wider text-accent-foreground shadow-lg">
                      Popilè
                    </span>
                  )}
                  {isCurrent && (
                    <span className="absolute -top-2.5 left-5 rounded-full bg-success px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
                      Aktif
                    </span>
                  )}

                  <div className="flex items-baseline justify-between">
                    <p className="text-lg font-extrabold">{p.name}</p>
                    <p className="text-right">
                      <span className="text-xl font-extrabold tabular-nums">
                        {p.priceHTG === 0 ? 'Gratis' : formatShortHTG(p.priceHTG)}
                      </span>
                      {p.priceHTG > 0 && (
                        <span className="text-xs font-medium text-muted-foreground"> /mwa</span>
                      )}
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] font-medium italic text-muted-foreground">“{p.tagline}”</p>
                  {p.estimatedValueHTG > 0 && (
                    <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                      Valè estime : {formatShortHTG(p.estimatedValueHTG)}
                    </p>
                  )}

                  <ul className="mt-3 space-y-1.5">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-success" strokeWidth={3} />
                        <span className="text-muted-foreground">{b}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <PrimaryButton onClick={onSubscribe} disabled={isCurrent}>
            {isCurrent
              ? 'Plan aktif ou'
              : `Abone nan ${plan.name}${plan.priceHTG > 0 ? ` — ${formatShortHTG(plan.priceHTG)}/mwa` : ''}`}
          </PrimaryButton>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Peman sekirize ak PIN ou
          </p>
        </div>
      </div>

      {showPin && (
        <SecurePinSheet
          sub={`Abònman ${plan.name} — ${formatShortHTG(plan.priceHTG)}/mwa`}
          onSuccess={subscribe}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      )}
    </div>
  )

  function pushHelp() {
    showToast('Sipò : sipot@piyes.ht · +509 2810-0000', 'info')
  }
}