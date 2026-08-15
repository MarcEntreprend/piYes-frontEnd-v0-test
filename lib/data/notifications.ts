import type { AppNotification } from '@/lib/types'
import { mockNotifications } from '@/data'

// Notifications feed — sourced exclusively from /data (notifications.ts).
export const notifications: AppNotification[] = mockNotifications.map((n) => ({
  id: n.id,
  icon: n.icon,
  title: n.title,
  body: n.body,
  timeLabel: n.timeLabel,
  unread: n.unread,
}))
