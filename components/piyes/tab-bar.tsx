// components/piyes/tab-bar.tsx

'use client'

import { Home, ArrowLeftRight, Wallet, Settings, QrCode } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNav, type Tab } from './navigation'
import { unreadCount } from '@/lib/data/notifications'

const items: { tab: Tab; label: string; icon: typeof Home }[] = [
  { tab: 'home', label: 'Akèy', icon: Home },
  { tab: 'activity', label: 'Aktivite', icon: ArrowLeftRight },
  { tab: 'wallet', label: 'Kont', icon: Wallet },
  { tab: 'settings', label: 'Settings', icon: Settings },
]

export function TabBar({ active }: { active: Tab }) {
  const { goTab, push } = useNav()
  const unread = unreadCount()

  return (
    <div className="no-print absolute bottom-4 left-4 right-4 z-50">
      <div className="rounded-3xl bg-card/90 px-2 py-2 shadow-lg shadow-black/10 backdrop-blur-xl ring-1 ring-border/40">
        <nav className="flex items-center justify-around">
          {items.slice(0, 2).map((item) => (
            <TabButton
              key={item.tab}
              {...item}
              badge={item.tab === 'home' && unread > 0 ? unread : undefined}
              active={active === item.tab}
              onClick={() => goTab(item.tab)}
            />
          ))}

          {/* Bouton QR central – arrondi et surélevé */}
          <button
            type="button"
            onClick={() => push('scan')}
            aria-label="Peye ak QR"
            className="flex flex-col items-center gap-0.5 transition-transform active:scale-95"
          >
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <QrCode className="size-7" strokeWidth={2.2} />
            </span>
            {/* <span className="text-[9px] font-medium text-muted-foreground">QR</span> */}
          </button>

          {items.slice(2).map((item) => (
            <TabButton
              key={item.tab}
              {...item}
              active={active === item.tab}
              onClick={() => goTab(item.tab)}
            />
          ))}
        </nav>
      </div>
    </div>
  )
}

function TabButton({
  label,
  icon: Icon,
  active,
  badge,
  onClick,
}: {
  label: string
  icon: typeof Home
  active: boolean
  badge?: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 transition-colors duration-200 active:scale-95',
        active ? 'text-primary' : 'text-muted-foreground',
      )}
      aria-current={active ? 'page' : undefined}
    >
      <span className="relative">
        <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
        {badge ? (
          <span className="absolute -right-1.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black text-accent-foreground">
            {badge > 9 ? '9+' : badge}
          </span>
        ) : null}
      </span>
      <span className={cn('text-[9px]', active ? 'font-bold' : 'font-medium')}>{label}</span>
    </button>
  )
}