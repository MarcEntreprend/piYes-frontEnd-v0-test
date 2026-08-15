import type { ScheduledPaymentView } from '@/lib/types'
import { mockScheduledPayments } from '@/data'

// Scheduled payments — sourced exclusively from /data (scheduler domain).
// Centimes HTG → gourdes HTG for the displayed amount.
export const scheduledPayments: ScheduledPaymentView[] = mockScheduledPayments.map((s) => ({
  id: s.id,
  title: s.title ?? 'Peman pwograme',
  amountHTG: Math.abs(s.amount) / 100,
  counterparty: s.counterparty,
  dueDate: s.dueDate,
  type: s.type,
  frequency: s.frequency,
  status: s.status,
  reminders: s.reminders,
}))
