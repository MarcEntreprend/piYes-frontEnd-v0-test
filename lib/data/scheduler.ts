import type { ScheduledPaymentView } from '@/lib/types'
import { mockScheduledPayments } from '@/data'

// Scheduled payments — sourced exclusively from /data (scheduler domain).
// Mutable store : les créations (POST /scheduler/create) et suppressions
// persistent dans la session.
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

export function addScheduledPayment(p: ScheduledPaymentView) {
  scheduledPayments.unshift(p)
}

export function removeScheduledPayment(id: string) {
  const i = scheduledPayments.findIndex((x) => x.id === id)
  if (i >= 0) scheduledPayments.splice(i, 1)
}

export function updateScheduledPaymentStatus(id: string, status: ScheduledPaymentView['status']) {
  const p = scheduledPayments.find((x) => x.id === id)
  if (p) p.status = status
}
