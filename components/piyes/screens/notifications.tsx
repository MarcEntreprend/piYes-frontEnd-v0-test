'use client'

import { useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  Info,
  Settings as SettingsIcon,
  CheckCheck,
  CalendarClock,
  TicketPercent,
  type LucideIcon,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { notifications, markRead, markAllRead } from '@/lib/data/notifications'
import { highlightElement } from '@/lib/search-utils'
import { cn } from '@/lib/utils'
import type { AppNotification } from '@/lib/types'


const iconMap: Record<string, { Icon: LucideIcon; cls: string }> = {
  'money-in': { Icon: ArrowDownLeft, cls: 'bg-success/12 text-success' },
  'money-out': { Icon: ArrowUpRight, cls: 'bg-primary/10 text-primary' },
  security: { Icon: ShieldAlert, cls: 'bg-accent/12 text-accent' },
  info: { Icon: Info, cls: 'bg-secondary text-foreground' },
  reminder: { Icon: CalendarClock, cls: 'bg-accent/12 text-accent' },
  promo: { Icon: TicketPercent, cls: 'bg-secondary text-foreground' },
}

/** Navigation métier par type + route DB (plus de keyword matching fragile). */
function targetFor(n: AppNotification): Parameters<ReturnType<typeof useNav>['push']>[0] | null {
  if (n.route) return n.route as Parameters<ReturnType<typeof useNav>['push']>[0]
  return null
}

export function NotificationsScreen() {
  const { push } = useNav()
  const { showToast } = useToast()
  const [, bump] = useState(0)

  const open = (n: AppNotification) => {
    markRead(n.id)
    const to = targetFor(n)
    if (to) {
      // Pour les transactions, passe l'id pour deep-highlight dans Aktivite.
      const txId = n.data?.txId as string | undefined
      push(to, txId ? { highlightTxId: txId } : {})
      // Surligne le bloc ciblé après navigation (comme la recherche globale).
      if (n.targetId) highlightElement(n.targetId)
    } else {
      bump((x) => x + 1)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Notifikasyon"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                markAllRead()
                showToast('Tout notifikasyon yo li.', 'success')
                bump((x) => x + 1)
              }}
              aria-label="Make tout kòm li"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90"
            >
              <CheckCheck className="size-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => push('notifications-settings')}
              aria-label="Paramèt notifikasyon"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90"
            >
              <SettingsIcon className="size-5" strokeWidth={2.2} />
            </button>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
        <div className="space-y-2">
          {notifications.map((n) => {
            const { Icon, cls } = iconMap[n.type]
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => open(n)}
                className={cn(
                  'relative flex w-full items-start gap-3 rounded-2xl p-3.5 text-left ring-1 transition active:scale-[0.99]',
                  !n.isRead ? 'bg-primary/5 ring-primary/25' : 'bg-card ring-border',
                )}
              >
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', cls)}>
                  <Icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn('truncate text-[15px]', !n.isRead ? 'font-extrabold' : 'font-semibold')}>
                      {n.title}
                    </span>
                    {!n.isRead ? <span className="size-2 shrink-0 rounded-full bg-accent" /> : null}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[11px] font-medium text-muted-foreground/70">
                    {n.timestamp.slice(11, 16)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
