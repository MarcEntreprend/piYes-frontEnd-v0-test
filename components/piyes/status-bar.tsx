// components/piyes/status-bar.tsx
import { Signal, Wifi, BatteryFull } from 'lucide-react'
import { cn } from '@/lib/utils'
import { appConfig } from '@/lib/data/config'

export function StatusBar({
  dark = false,
  isHome = false
}: {
  dark?: boolean
  isHome?: boolean
}) {
  return (
    <div
      className={cn(
        'no-print flex h-11 shrink-0 items-center justify-between px-6 pt-1 text-[13px] font-semibold tabular-nums',
        isHome
          ? 'text-white bg-primary'  // ← Même couleur que le header
          : dark
            ? 'text-white'
            : 'text-foreground',
      )}
    >
      <span>{appConfig.statusBarTime}</span>
      <div className="flex items-center gap-1.5">
        <Signal className="size-4" strokeWidth={2.5} />
        <Wifi className="size-4" strokeWidth={2.5} />
        <BatteryFull className="size-5" strokeWidth={2} />
      </div>
    </div>
  )
}