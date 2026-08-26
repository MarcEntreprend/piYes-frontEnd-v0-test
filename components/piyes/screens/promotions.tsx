// components/piyes/screens/promotions.tsx

'use client'

import { useState } from 'react'
import { TicketPercent, Copy, Check, Sparkles, Crown, ChevronRight } from 'lucide-react'

import { useScrollRestore } from '@/lib/scroll-restore'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { copyText } from '@/lib/clipboard'
import { promotions } from '@/lib/data/promotions'
import { cn } from '@/lib/utils'

export function PromotionsScreen() {
  const { back, push } = useNav()
  const { showToast } = useToast()
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (id: string, code?: string) => {
    if (!code) return
    const ok = await copyText(code)
    setCopied(ok ? id : null)
    showToast(ok ? 'Kod la kopye!' : 'Kopi pa reyisi.', ok ? 'success' : 'error')
    setTimeout(() => setCopied(null), 1600)
  }

  const active = promotions.filter((p) => p.active)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Pwomosyon" onBack={back} />

      <div
        ref={useScrollRestore('promotions')}
        className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5"
      >
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Club piYès — abonnements */}
          <button
            type="button"
            onClick={() => push('plans')}
            className="flex w-full items-center gap-3 rounded-3xl bg-linear-to-br from-chart-4 to-chart-5 p-5 text-left text-white shadow-xl transition active:scale-[0.98]"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <Crown className="size-6" strokeWidth={2.2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">Club piYès</span>
              <span className="block text-sm text-white/85">
                Abònman ak kachbak, kat ilimite ak plis
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0" />
          </button>

          {/* Promotions actives */}
          {active.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-xl shadow-primary/20"
            >
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary-foreground/15">
                  <TicketPercent className="size-5" strokeWidth={2.2} />
                </span>
                <p className="text-lg font-extrabold leading-tight">{p.title}</p>
              </div>
              <p className="mt-2 text-sm text-primary-foreground/85">{p.subtitle}</p>

              {p.code && (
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
              )}

              <p className="mt-3 text-xs font-medium text-primary-foreground/70">
                Jiska{' '}
                {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(
                  new Date(p.endsAt),
                )}
              </p>
            </div>
          ))}

          {active.length === 0 && (
            <p className="mt-16 text-center text-muted-foreground">
              Pa gen pwomosyon aktif kounye a.
            </p>
          )}

          <button
            onClick={back}
            className="mt-4 w-full py-2 text-center text-sm font-semibold text-primary hover:underline"
          >
            Retounen
          </button>
        </div>
      </div>
    </div>
  )
}