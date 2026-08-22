// Formatting helpers shared across screens.
// Display values (today's date, etc.) come from /data config, never hardcoded.
import { appConfig } from '@/lib/data/config'

export function formatHTG(amount: number, opts?: { withSign?: boolean }): string {
  const abs = Math.abs(amount)
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs)
  const sign = opts?.withSign ? (amount < 0 ? '−' : '+') : ''
  return `${sign}${formatted} HTG`
}

export function formatShortHTG(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(Math.abs(amount))} HTG`
}

const TX_LABELS: Record<string, string> = {
  send: 'Voye',
  receive: 'Resevwa',
  deposit: 'Depo',
  withdraw: 'Retrè',
  payment: 'Peman',
}

export function txLabel(type: string): string {
  return TX_LABELS[type] ?? type
}

// Positive types add to the balance, negative types subtract.
export function isCredit(type: string): boolean {
  return type === 'receive' || type === 'deposit'
}

export function formatTxDate(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function formatDayGroup(iso: string): string {
  const d = new Date(iso)
  const today = new Date(appConfig.todayISO)
  const isSameDay = d.toDateString() === today.toDateString()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const isYesterday = d.toDateString() === yesterday.toDateString()
  if (isSameDay) return "Jodi a"
  if (isYesterday) return 'Yè'
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(d)
}

/** Segmentation fine (v0 useGroupedTransactions) : hier, avant-hier, jour de semaine, semaine/mois nommés. */
export function formatDayGroupFine(iso: string): string {
  const d = new Date(iso)
  const today = new Date(appConfig.todayISO)
  const startOfToday = new Date(today)
  startOfToday.setHours(0, 0, 0, 0)

  const dayMs = 86_400_000
  const daysAgo = Math.floor((startOfToday.getTime() - new Date(d).setHours(0, 0, 0, 0)) / dayMs)

  if (daysAgo <= 0) return 'Jodi a'
  if (daysAgo === 1) return 'Yè'
  if (daysAgo === 2) return 'Avan-yè'
  if (daysAgo < 7) return new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(d)
  if (daysAgo < 14) return 'Semèn ki pase'
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(d)
}
