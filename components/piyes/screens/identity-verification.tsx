'use client'

import { useState } from 'react'
import { IdCard, Camera, MapPin, Check, Lock, BadgeCheck } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { cn } from '@/lib/utils'

type StepId = 'id' | 'selfie' | 'address'

const steps: { id: StepId; title: string; desc: string; Icon: typeof IdCard }[] = [
  { id: 'id', title: 'Kart idantifikasyon', desc: 'Foto NIN ou (devan ak dèyè)', Icon: IdCard },
  { id: 'selfie', title: 'Selfie', desc: 'Yon selfi klè, fas dekouvri', Icon: Camera },
  { id: 'address', title: 'Adrès', desc: 'Konfime vil la kote ou rete', Icon: MapPin },
]

export function IdentityVerificationScreen() {
  const { back } = useNav()
  const [done, setDone] = useState<Record<StepId, boolean>>({
    id: true,
    selfie: false,
    address: false,
  })
  const [submitted, setSubmitted] = useState(false)

  const allDone = steps.every((s) => done[s.id])

  if (submitted) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
            <Check className="size-8" strokeWidth={2.6} />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold">Yo ap verifye ou</h1>
          <p className="mt-2 text-pretty text-muted-foreground">
            N ap revize enfòmasyon ou yo. Sa ka pran kèk minit. N ap avèti ou kòm si li fini.
          </p>
          <PrimaryButton variant="secondary" className="mt-8" onClick={back}>
            Retounen
          </PrimaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Verifye idantite ou" />

      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-6 pb-8">
        <div className="flex items-start gap-3 rounded-2xl bg-success/10 p-4 text-success">
          <BadgeCheck className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm font-semibold">
            Ogmante limit ou yo ak debloke tout sèvis piYès lè ou verifye idantite ou.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {steps.map((step) => {
            const Icon = step.Icon
            const isDone = done[step.id]
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setDone((d) => ({ ...d, [step.id]: !d[step.id] }))}
                className={cn(
                  'flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition active:scale-[0.98]',
                  isDone ? 'bg-success/8 ring-success/30' : 'bg-card ring-border',
                )}
              >
                <span
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl',
                    isDone ? 'bg-success/15 text-success' : 'bg-secondary text-foreground',
                  )}
                >
                  {isDone ? <Check className="size-5" strokeWidth={2.6} /> : <Icon className="size-5" strokeWidth={2.2} />}
                </span>
                <span className="flex-1">
                  <span className="block font-bold leading-tight">{step.title}</span>
                  <span className="block text-sm text-muted-foreground">{step.desc}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-primary/6 p-4 text-primary">
          <Lock className="mt-0.5 size-4 shrink-0" />
          <p className="text-xs leading-relaxed">
            Dokiman ou yo pwoteje epi yo pa janm pataje san pèmisyon ou.
          </p>
        </div>

        <div className="mt-auto pt-6">
          <PrimaryButton disabled={!allDone} onClick={() => setSubmitted(true)}>
            Voye verifikasyon an
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
