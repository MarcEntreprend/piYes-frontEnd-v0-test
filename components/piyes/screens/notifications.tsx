'use client'

import { ArrowDownLeft, ArrowUpRight, ShieldAlert, Info, Settings as SettingsIcon, type LucideIcon } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { notifications } from '@/lib/data/notifications'
import { cn } from '@/lib/utils'

const iconMap: Record<string, { Icon: LucideIcon; cls: string }> = {
  'money-in': { Icon: ArrowDownLeft, cls: 'bg-success/12 text-success' },
  'money-out': { Icon: ArrowUpRight, cls: 'bg-primary/10 text-primary' },
  security: { Icon: ShieldAlert, cls: 'bg-accent/12 text-accent' },
  info: { Icon: Info, cls: 'bg-secondary text-foreground' },
}

export function NotificationsScreen() {
  const { push } = useNav()
  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Notifikasyon"
        right={
          <button
            type="button"
            onClick={() => push('notifications-settings')}
            aria-label="Paramèt notifikasyon"
            className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90"
          >
            <SettingsIcon className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
        <div className="space-y-2">
          {notifications.map((n) => {
            const { Icon, cls } = iconMap[n.icon]
            return (
              <div
                key={n.id}
                className={cn(
                  'flex items-start gap-3 rounded-2xl p-4 transition-colors',
                  n.unread ? 'bg-primary/5 ring-1 ring-primary/15' : 'bg-card ring-1 ring-border',
                )}
              >
                <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-full', cls)}>
                  <Icon className="size-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-[15px] font-bold leading-tight">{n.title}</p>
                    {n.unread ? <span className="size-2 shrink-0 rounded-full bg-accent" /> : null}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground/80">{n.timeLabel}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
