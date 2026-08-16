import { mockNotifications, mockNotificationPrefs } from '@/data'
import type { AppNotification, NotificationPrefs } from '@/lib/types'

// Notifications feed — sourced exclusively from /data (notifications.ts).
export const notifications: AppNotification[] = mockNotifications.map((n) => ({
  id: n.id,
  icon: n.icon,
  title: n.title,
  body: n.body,
  timeLabel: n.timeLabel,
  unread: n.unread,
}))

// Notification preferences — sourced exclusively from /data.
export const notificationPrefs: NotificationPrefs = { ...mockNotificationPrefs }
