// lib/sync.ts
//
// Service de synchronisation simulé — remplace le polling API de la v0.
// Tick périodique : crée parfois une transaction entrante (pending → completed),
// mute les stores lib/data/* et émet un événement window 'piyes:data-changed'.
//
// Branchement backend réel plus tard : remplacer tick() par un WebSocket /
// fetch polling — l'API d'abonnement (onDataChange) reste identique.

import { transactions, recordTransaction } from './data/transactions'
import { currentUser, updateUserMock } from './data/user'
import { appConfig } from './data/config'
import { scheduledPayments } from './data/scheduler'

export type DataChangeKind =
  | 'transaction:new'
  | 'transaction:completed'
  | 'scheduled:confirmed'

export type DataChangeEvent = {
  kind: DataChangeKind
  id: string
  /** Payload contextuel léger (montant, titre…) pour toasts ciblés */
  meta?: Record<string, unknown>
}

const EVENT_NAME = 'piyes:data-changed'
const TICK_MS = 45_000
const INCOMING_PROBABILITY = 0.55

let started = false
let timer: ReturnType<typeof setInterval> | null = null

/** Abonnement aux changements de données — retourne une fonction unsubscribe. */
export function onDataChange(
  cb: (e: DataChangeEvent) => void,
): () => void {
  if (typeof window === 'undefined') return () => {}
  const handler = (ev: Event) => cb((ev as CustomEvent<DataChangeEvent>).detail)
  window.addEventListener(EVENT_NAME, handler)
  return () => window.removeEventListener(EVENT_NAME, handler)
}

function emit(e: DataChangeEvent) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<DataChangeEvent>(EVENT_NAME, { detail: e }))
}

const SENDERS = [
  { name: 'Woodline Pierre', tag: '@woodline' },
  { name: 'Rose-Berline Casimir', tag: '@roseb' },
  { name: 'Jonas Alcindor', tag: '@jonas' },
]

/** Un tick = possibilité d'une transaction entrante + confirmation d'un rappel. */
function tick() {
  // ── Rappel planifié confirmé par le payeur (port v0 polling scheduler) ──
  if (Math.random() < 0.3) {
    const pending = scheduledPayments.find((s) => s.status === 'PENDING')
    if (pending) {
      emit({
        kind: 'scheduled:confirmed',
        id: pending.id,
        meta: { title: pending.title },
      })
    }
  }

  if (Math.random() > INCOMING_PROBABILITY) return

  const sender = SENDERS[Math.floor(Math.random() * SENDERS.length)]
  const amountHTG = [150, 250, 500, 750, 1000, 2500][Math.floor(Math.random() * 6)]
  const id = `live_in_${Date.now()}`

  // Transaction pending (visible immédiatement dans l'historique)
  recordTransaction({
    id,
    type: 'receive',
    status: 'pending',
    amountHTG,
    title: sender.name,
    subtitle: `Vireman soti ${sender.tag}`,
    method: 'piyes',
    dateISO: appConfig.todayISO,
    reference: `PY-IN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
  })
  emit({ kind: 'transaction:new', id, meta: { amountHTG, title: sender.name } })

  // Confirmation après quelques secondes — crédite le solde.
  setTimeout(() => {
    const tx = transactions.find((t) => t.id === id)
    if (!tx || tx.status !== 'pending') return
    tx.status = 'completed'
    const before = currentUser.balanceHTG
    updateUserMock({ balanceHTG: before + amountHTG })
    tx.balanceBefore = before
    tx.balanceAfter = before + amountHTG
    emit({ kind: 'transaction:completed', id, meta: { amountHTG, title: sender.name } })
  }, 6_000 + Math.random() * 4_000)
}

export function startSyncService() {
  if (started || typeof window === 'undefined') return
  started = true
  timer = setInterval(tick, TICK_MS)
}

export function stopSyncService() {
  if (timer) clearInterval(timer)
  timer = null
  started = false
}
