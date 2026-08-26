import type { ScheduledPaymentView } from '@/lib/types'
import { mockScheduledPayments } from '@/data'

// Scheduled payments — sourced exclusively from /data (scheduler domain).
// Mutable store : les créations (POST /scheduler/create) et suppressions
// persistent via localStorage (comme cartes/contacts) — sera remplacé par GET /scheduler à la fusion.
// Centimes HTG → gourdes HTG for the displayed amount.
const SCHED_KEY = 'piyes-scheduled-payments'

function persistScheduled() {
  try { localStorage.setItem(SCHED_KEY, JSON.stringify(scheduledPayments)) } catch { /* noop */ }
}
function loadScheduled(): ScheduledPaymentView[] | null {
  try {
    const raw = localStorage.getItem(SCHED_KEY)
    if (raw) return JSON.parse(raw) as ScheduledPaymentView[]
  } catch { /* noop */ }
  return null
}

const mappedMocks: ScheduledPaymentView[] = mockScheduledPayments.map((s) => ({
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

export const scheduledPayments: ScheduledPaymentView[] = (() => {
  if (typeof window !== 'undefined') {
    const saved = loadScheduled()
    if (saved) return saved
  }
  return mappedMocks
})()

export function addScheduledPayment(p: ScheduledPaymentView) {
  scheduledPayments.unshift(p)
  persistScheduled()
}

export function removeScheduledPayment(id: string) {
  const i = scheduledPayments.findIndex((x) => x.id === id)
  if (i >= 0) { scheduledPayments.splice(i, 1); persistScheduled() }
}

export function updateScheduledPaymentStatus(id: string, status: ScheduledPaymentView['status']) {
  const p = scheduledPayments.find((x) => x.id === id)
  if (p) { p.status = status; persistScheduled() }
}

export function updateScheduledPaymentReminders(id: string, reminders: ScheduledPaymentView['reminders']) {
  const p = scheduledPayments.find((x) => x.id === id)
  if (p) { p.reminders = reminders; persistScheduled() }
}
