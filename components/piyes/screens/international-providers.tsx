'use client'

import { Globe, ShieldCheck, HelpCircle } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { internationalProviders } from '@/lib/data/international'
import { cn } from '@/lib/utils'

export function InternationalProvidersScreen() {
  const { push } = useNav()

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Transfè entènasyonal" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <h2 className="text-xl font-extrabold leading-tight">Chwazi yon prestataire</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ou ka voye lajan aletranje ak patnè sèrtifye piYès.
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {internationalProviders.map((p) => {
            const disabled = !p.route
            return (
              <button
                key={p.id}
                type="button"
                disabled={disabled}
                onClick={() => p.route && push(p.route as never)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition',
                  disabled ? 'opacity-50' : 'active:scale-[0.98]',
                )}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Globe className="size-6" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold leading-tight">{p.name}</span>
                    {p.badge ? (
                      <span className="rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-bold text-success">
                        {p.badge}
                      </span>
                    ) : null}
                    {disabled ? (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        Bientò
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">{p.description}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-success/8 p-4 text-success">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" />
          <p className="text-xs leading-relaxed font-medium">
            Tout transfè pase nan patnè sèrtifye. Lajan ou pwoteje jiskaske li rive.
          </p>
        </div>

        <button
          type="button"
          onClick={() => push('help-center')}
          className="mx-auto mt-6 flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <HelpCircle className="size-4" />
          Bezwen èd?
        </button>
      </div>
    </div>
  )
}
