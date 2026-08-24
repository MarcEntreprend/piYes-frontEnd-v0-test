// components\piyes\tab-bar.tsx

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
    <div className="no-print relative shrink-0 border-t border-border bg-card/95 backdrop-blur-xl">
      <nav className="flex items-stretch justify-around px-2 pb-6 pt-2">
        {items.slice(0, 2).map((item) => (
          <TabButton
            key={item.tab}
            {...item}
            badge={item.tab === 'home' && unread > 0 ? unread : undefined}
            active={active === item.tab}
            onClick={() => goTab(item.tab)}
          />
        ))}

        {/* Center pay button */}
        <div className="flex w-16 items-start justify-center">
          <button
            type="button"
            onClick={() => push('scan')}
            aria-label="Peye ak QR"
            className="-mt-7 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-card transition-transform duration-200 active:scale-90"
          >
            <QrCode className="size-7" strokeWidth={2.2} />
          </button>
        </div>

        {items.slice(2).map((item) => (
          <TabButton key={item.tab} {...item} active={active === item.tab} onClick={() => goTab(item.tab)} />
        ))}
      </nav>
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
        'relative flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 transition-colors duration-200 active:scale-95',
        active ? 'text-primary' : 'text-muted-foreground',
      )}
      aria-current={active ? 'page' : undefined}
    >
      <span className="relative">
        <Icon className="size-6" strokeWidth={active ? 2.6 : 2} />
        {badge ? (
          <span className="absolute -right-2 -top-1 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black text-accent-foreground">
            {badge > 9 ? '9+' : badge}
          </span>
        ) : null}
      </span>
      <span className={cn('text-[11px]', active ? 'font-bold' : 'font-medium')}>{label}</span>
    </button>
  )
}
