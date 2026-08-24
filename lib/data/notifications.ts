import { mockNotifications, mockNotificationPrefs } from '@/data'
import type { AppNotification, NotificationPrefs } from '@/lib/types'

// Mutable notifications store — aligné sur le schéma DB.
// Persistance localStorage pour l'état lu (survit au refresh).
const READ_KEY = 'piyes-notif-read'

export const notifications: AppNotification[] = mockNotifications.map((n) => ({
  ...n,
}))

// Restaure l'état lu persisté.
if (typeof window !== 'undefined') {
  try {
    const readIds = new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? '[]') as string[])
    for (const n of notifications) n.isRead = readIds.has(n.id) || !n.isRead ? readIds.has(n.id) : n.isRead
  } catch {
    /* noop */
  }
}

function persistReadState() {
  try {
    localStorage.setItem(
      READ_KEY,
      JSON.stringify(notifications.filter((n) => !n.isRead).map((n) => n.id)),
    )
  } catch {
    /* noop */
  }
}

export function markRead(id: string) {
  const n = notifications.find((x) => x.id === id)
  if (n) {
    n.isRead = true
    persistReadState()
  }
}

export function markAllRead() {
  for (const n of notifications) n.isRead = true
  persistReadState()
}

export function unreadCount(): number {
  return notifications.filter((n) => !n.isRead).length
}

/** Push une notification entrante (backend simulé ou auto-notify local). */
export function pushNotification(n: AppNotification) {
  notifications.unshift(n)
  persistReadState()
}

// Notification preferences — persisted to localStorage.
const PREFS_KEY = 'piyes-notif-prefs'

export const notificationPrefs: NotificationPrefs = { ...mockNotificationPrefs }

export function loadPrefs(): NotificationPrefs {
  try {
    const saved = localStorage.getItem(PREFS_KEY)
    if (saved) Object.assign(notificationPrefs, JSON.parse(saved))
  } catch {
    /* noop */
  }
  return notificationPrefs
}

export function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(notificationPrefs))
  } catch {
    /* noop */
  }
}
