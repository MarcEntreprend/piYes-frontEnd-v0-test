// components/piyes/screens/notifications.tsx
//
// Port v0 : multi-sélection long-press + suppression batch, dismiss persistant,
// navigation typée par notification (highlight deep-link).

'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  Info,
  Settings as SettingsIcon,
  CheckCheck,
  CalendarClock,
  TicketPercent,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { notifications, markRead } from '@/lib/data/notifications'
import { highlightElement } from '@/lib/search-utils'
import { cn } from '@/lib/utils'
import type { AppNotification } from '@/lib/types'

const DISMISSED_KEY = 'piyes-cleared-notifications'

const iconMap: Record<string, { Icon: LucideIcon; cls: string }> = {
  'money-in': { Icon: ArrowDownLeft, cls: 'bg-success/12 text-success' },
  'money-out': { Icon: ArrowUpRight, cls: 'bg-primary/10 text-primary' },
  security: { Icon: ShieldAlert, cls: 'bg-accent/12 text-accent' },
  info: { Icon: Info, cls: 'bg-secondary text-foreground' },
  reminder: { Icon: CalendarClock, cls: 'bg-accent/12 text-accent' },
  promo: { Icon: TicketPercent, cls: 'bg-secondary text-foreground' },
}

function loadDismissed(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

/** Navigation typée (port v0) : chaque type de notif route avec contexte. */
function targetFor(
  n: AppNotification,
): { to: Parameters<ReturnType<typeof useNav>['push']>[0]; payload?: Record<string, unknown> } | null {
  const txId = n.data?.txId as string | undefined
  switch (n.type) {
    case 'reminder':
      // Rappel planifié → liste des peman (onglet pertinent géré là-bas).
      return n.route
        ? { to: n.route as Parameters<ReturnType<typeof useNav>['push']>[0] }
        : { to: 'scheduled-payments' }
    case 'security':
      return { to: 'security' }
    case 'promo':
      return { to: 'promotions' }
    case 'money-in':
    case 'money-out':
      if (n.route) {
        return {
          to: n.route as Parameters<ReturnType<typeof useNav>['push']>[0],
          payload: txId ? { highlightTxId: txId } : {},
        }
      }
      return { to: 'activity', payload: txId ? { highlightTxId: txId } : {} }
    default:
      if (n.route) {
        return { to: n.route as Parameters<ReturnType<typeof useNav>['push']>[0], payload: txId ? { highlightTxId: txId } : {} }
      }
      return null
  }
}

export function NotificationsScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()
  const [, bump] = useState(0)

  // ── Multi-sélection (long-press) — port v0 ──
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const pressTimer = useRef<number | null>(null)
  const longPressed = useRef(false)

  // ── Dismissal persistant (port v0 piyes_cleared_notifications) ──
  const [dismissed, setDismissed] = useState<Set<string>>(loadDismissed)
  const visible = notifications.filter((n) => !dismissed.has(n.id))
  const unread = visible.filter((n) => !n.isRead).length

  const persistDismissed = (next: Set<string>) => {
    setDismissed(next)
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify([...next]))
    } catch {
      /* noop */
    }
  }

  useEffect(() => () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }, [])

  const startPress = (id: string) => {
    longPressed.current = false
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true
      setSelectMode(true)
      setSelected((s) => new Set(s).add(id))
    }, 480)
  }
  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }

  const toggleSelected = (id: string) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const open = (n: AppNotification) => {
    markRead(n.id)
    const t = targetFor(n)
    if (t) {
      push(t.to, (t.payload ?? {}) as never)
      if (n.targetId) highlightElement(n.targetId)
    } else {
      bump((x) => x + 1)
    }
  }

  const onRowClick = (n: AppNotification) => {
    if (selectMode) return toggleSelected(n.id)
    if (longPressed.current) return
    open(n)
  }

  const clearSelected = () => {
    const next = new Set(dismissed)
    selected.forEach((id) => {
      next.add(id)
      const n = notifications.find((x) => x.id === id)
      if (n && !n.isRead) markRead(id)
    })
    persistDismissed(next)
    setSelected(new Set())
    setSelectMode(false)
    bump((x) => x + 1)
    showToast(`${selected.size} notifikasyon efase.`, 'success')
  }

  const selectAll = () => setSelected(new Set(visible.map((n) => n.id)))

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title={selectMode ? `${selected.size} chwazi` : 'Notifikasyon'}
        onBack={
          selectMode
            ? () => {
                setSelectMode(false)
                setSelected(new Set())
              }
            : back
        }
        right={
          <div className="flex items-center gap-2">
            {!selectMode && unread > 0 ? (
              <button
                type="button"
                onClick={() => {
                  visible.forEach((n) => {
                    if (!n.isRead) markRead(n.id)
                  })
                  showToast('Tout notifikasyon yo li.', 'success')
                  bump((x) => x + 1)
                }}
                aria-label="Make tout kòm li"
                className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90 hover:bg-muted"
              >
                <CheckCheck className="size-5" strokeWidth={2.2} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => push('notifications-settings')}
              aria-label="Paramèt notifikasyon"
              className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90 hover:bg-muted"
            >
              <SettingsIcon className="size-5" strokeWidth={2.2} />
            </button>
          </div>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-32">
        <div className="mx-auto w-full max-w-md space-y-2 pt-2">
          {visible.length === 0 ? (
            <p className="mt-16 text-center text-sm text-muted-foreground">
              Pa gen notifikasyon.
            </p>
          ) : null}

          {/* Select-all rapide en mode sélection */}
          {selectMode ? (
            <button
              type="button"
              onClick={() => (selected.size === visible.length ? setSelected(new Set()) : selectAll())}
              className="mb-1 px-2 text-xs font-bold text-primary hover:underline"
            >
              {selected.size === visible.length ? 'Chwazi anyen' : 'Chwazi tout'}
            </button>
          ) : null}

          {visible.map((n) => {
            const { Icon, cls } = iconMap[n.type] ?? iconMap.info
            const isSelected = selected.has(n.id)
            return (
              <div
                key={n.id}
                data-highlight-id={n.targetId}
                className={cn(
                  'relative flex items-start gap-3 rounded-2xl border p-3.5 transition',
                  selectMode && isSelected
                    ? 'border-primary bg-primary/8'
                    : selectMode
                      ? 'border-border/70 bg-card'
                      : !n.isRead
                        ? 'border-primary/25 bg-primary/5'
                        : 'border-border/70 bg-card shadow-sm',
                )}
              >
                {/* Checkbox mode sélection */}
                {selectMode ? (
                  <button
                    type="button"
                    onClick={() => toggleSelected(n.id)}
                    aria-label="Chwazi"
                    className={cn(
                      'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-input',
                    )}
                  >
                    {isSelected ? <CheckCheck className="size-3.5" strokeWidth={3} /> : null}
                  </button>
                ) : null}

                <button
                  type="button"
                  onPointerDown={() => startPress(n.id)}
                  onPointerUp={cancelPress}
                  onPointerLeave={cancelPress}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => onRowClick(n)}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-xl',
                      cls,
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          'truncate text-[15px]',
                          !n.isRead ? 'font-extrabold' : 'font-semibold',
                        )}
                      >
                        {n.title}
                      </span>
                      {!n.isRead && <span className="size-2 shrink-0 rounded-full bg-accent" />}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                      {n.body}
                    </span>
                    <span className="mt-1 block text-[11px] font-medium text-muted-foreground/70">
                      {n.timestamp.slice(11, 16)}
                    </span>
                  </span>
                </button>

                {/* Dismiss X (port v0 hover-dismiss → bouton permanent léger) */}
                {!selectMode ? (
                  <button
                    type="button"
                    aria-label="Efase notifikasyon"
                    onClick={(e) => {
                      e.stopPropagation()
                      persistDismissed(new Set(dismissed).add(n.id))
                      bump((x) => x + 1)
                    }}
                    className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full text-muted-foreground/50 opacity-70 transition hover:bg-secondary hover:text-destructive active:scale-90"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      {/* Barre d'actions flottante — suppression batch (port v0) */}
      {selectMode && selected.size > 0 ? (
        <div className="absolute inset-x-4 bottom-6 z-40 animate-rise rounded-3xl bg-neutral-900/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectMode(false)
                setSelected(new Set())
              }}
              aria-label="Anile seleksyon"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 active:scale-90"
            >
              <X className="size-4" />
            </button>
            <p className="flex-1 text-sm font-extrabold">{selected.size} chwazi</p>
            <button
              type="button"
              onClick={clearSelected}
              className="flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2.5 text-xs font-bold active:scale-95"
            >
              <Trash2 className="size-3.5" />
              Efase yo
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
