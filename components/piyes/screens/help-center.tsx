'use client'

import { useState } from 'react'
import { MessageSquare, Phone, Mail, ChevronDown, HelpCircle } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'Kijan m voye lajan?',
    a: 'Klike sou bouton Voye sou akèy la, chwazi yon kontak oswa eskane yon QR, antre montan an epi konfime ak kòd sekrè ou.',
  },
  {
    q: 'Konbyen li koute?',
    a: 'Voye ak resevwa lajan sou piYès se gratis. Kèk sèvis deyò ka gen ti frè, yo toujou montre li anvan ou konfime.',
  },
  {
    q: 'Kijan m ta renouvle kòd sekrè mwen?',
    a: 'Ale nan Pwofil → Sekirite → Chanje kòd sekrè. W ap bezwen kòd la aktyèl la pou konfime chanjman an.',
  },
  {
    q: 'Montan m nan pa rive?',
    a: 'Tcheke estati tranzaksyon an nan Aktivite. Si li toujou an atant apre 30 minit, kontakte sipò a avèk referans tranzaksyon an.',
  },
]

export function HelpCenterScreen() {
  const { back } = useNav()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Èd ak sipò" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary-foreground/15">
            <HelpCircle className="size-6" strokeWidth={2.2} />
          </span>
          <div>
            <p className="font-bold leading-tight">Kijan nou ka ede w?</p>
            <p className="text-sm text-primary-foreground/80">Jwenn repons byen vit.</p>
          </div>
        </div>

        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Kèsyon souvan
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {faqs.map((f, i) => (
            <div key={f.q} style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}>
              <button
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center gap-3 px-4 py-4 text-left"
              >
                <span className="flex-1 font-semibold leading-tight">{f.q}</span>
                <ChevronDown
                  className={cn('size-5 shrink-0 text-muted-foreground transition-transform', open === i && 'rotate-180')}
                  strokeWidth={2.2}
                />
              </button>
              {open === i ? <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</p> : null}
            </div>
          ))}
        </div>

        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Kontakte nou
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {[
            { icon: MessageSquare, label: 'Chat an dirèk', hint: 'Disponib 7j/7, 6h — 22h' },
            { icon: Phone, label: 'Telefòn', hint: '+509 2 888 77 66' },
            { icon: Mail, label: 'Imèl', hint: 'sipò@piyes.ht' },
          ].map((c, i) => {
            const Icon = c.icon
            return (
              <button
                key={c.label}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Icon className="size-4.5" strokeWidth={2.1} />
                </span>
                <span className="flex-1 font-semibold">{c.label}</span>
                <span className="text-sm text-muted-foreground">{c.hint}</span>
              </button>
            )
          })}
        </div>

        <button onClick={back} className="mt-8 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>
      </div>
    </div>
  )
}
