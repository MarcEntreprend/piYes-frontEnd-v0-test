import { mockNotifications, mockNotificationPrefs } from '@/data'
import type { AppNotification, NotificationPrefs } from '@/lib/types'

// Mutable notifications store — mark-read persists in session.
export const notifications: AppNotification[] = mockNotifications.map((n) => ({
  id: n.id,
  icon: n.icon,
  title: n.title,
  body: n.body,
  timeLabel: n.timeLabel,
  unread: n.unread,
}))

export function markRead(id: string) {
  const n = notifications.find((x) => x.id === id)
  if (n) n.unread = false
}

export function markAllRead() {
  for (const n of notifications) n.unread = false
}

export function unreadCount(): number {
  return notifications.filter((n) => n.unread).length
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