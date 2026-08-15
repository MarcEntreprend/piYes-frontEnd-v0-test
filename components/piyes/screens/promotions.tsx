'use client'

import { useState } from 'react'
import { TicketPercent, Copy, Check, Sparkles } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { promotions } from '@/lib/data/promotions'
import { cn } from '@/lib/utils'

export function PromotionsScreen() {
  const { back } = useNav()
  const [copied, setCopied] = useState<string | null>(null)

  const copy = (id: string, code?: string) => {
    if (!code) return
    setCopied(id)
    setTimeout(() => setCopied(null), 1600)
  }

  const active = promotions.filter((p) => p.active)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Pwomosyon" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {active.map((p) => (
          <div
            key={p.id}
            className="mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-xl shadow-primary/20"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary-foreground/15">
                <TicketPercent className="size-5" strokeWidth={2.2} />
              </span>
              <p className="text-lg font-extrabold leading-tight">{p.title}</p>
            </div>
            <p className="mt-2 text-sm text-primary-foreground/85">{p.subtitle}</p>

            {p.code ? (
              <button
                type="button"
                onClick={() => copy(p.id, p.code)}
                className="mt-4 flex w-full items-center justify-between rounded-2xl bg-primary-foreground/15 px-4 py-3 transition active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="size-4" />
                  <span className="font-mono text-base font-bold tracking-wider">{p.code}</span>
                </span>
                <span
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                    copied === p.id ? 'bg-success/25' : 'bg-primary-foreground/20',
                  )}
                >
                  {copied === p.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied === p.id ? 'Kopye' : 'Kopye'}
                </span>
              </button>
            ) : null}

            <p className="mt-3 text-xs font-medium text-primary-foreground/70">
              Jiska {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(new Date(p.endsAt))}
            </p>
          </div>
        ))}

        {active.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">Pa gen pwomosyon aktif kounye a.</p>
        ) : null}

        <button onClick={back} className="mt-8 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>
      </div>
    </div>
  )
}
