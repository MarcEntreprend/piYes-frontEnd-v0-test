'use client'

import { useMemo } from 'react'
import { Smartphone, Zap, Droplets, Wifi, ShieldCheck, Store, ChevronRight } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { serviceProviders } from '@/lib/data/services'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'

const categoryMeta: Record<string, { label: string; Icon: typeof Zap }> = {
  'mobile-recharge': { label: 'Rechaj telefòn', Icon: Smartphone },
  electricity: { label: 'Elektrisite', Icon: Zap },
  water: { label: 'Dlo', Icon: Droplets },
  internet: { label: 'Entènèt', Icon: Wifi },
  insurance: { label: 'Asirans', Icon: ShieldCheck },
  other: { label: 'Lòt sèvis', Icon: Store },
}

export function ServicesMarketScreen() {
  const { push } = useNav()

  const grouped = useMemo(() => {
    const map = new Map<string, typeof serviceProviders>()
    for (const p of serviceProviders) {
      const key = p.category
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(p)
    }
    return Array.from(map.entries())
  }, [])

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Sèvis ak peman" subtitle="Peye bòl ou yo nan kèk tchòk" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {grouped.map(([category, providers]) => {
          const meta = categoryMeta[category] ?? categoryMeta.other
          const Icon = meta.Icon
          return (
            <div key={category} className="mt-5">
              <h2 className="mb-2 px-1 text-sm font-bold text-muted-foreground">{meta.label}</h2>
              <div className="flex flex-col gap-2.5">
                {providers.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => push('mobile-recharge', { providerId: p.id, title: p.name })}
                    className="flex items-center gap-3 rounded-2xl bg-card p-3.5 text-left ring-1 ring-border transition active:scale-[0.98]"
                  >
                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-xl',
                        avatarBg[p.logoColor ?? 'primary'] ?? avatarBg.primary,
                      )}
                    >
                      <Icon className="size-5" strokeWidth={2.2} />
                    </span>
                    <span className="flex-1 font-semibold">{p.name}</span>
                    <ChevronRight className="size-5 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
