import type { Transaction } from '@/lib/types'
import { mockTransactions, mockGeneratedTransactions } from '@/data'
import { pushNotification } from '@/lib/data/notifications'
import { formatShortHTG } from '@/lib/format'
import { currentUser } from '@/lib/data/user'

// Maps OpenAPI transaction types + role to the UI transaction type.
// Centimes HTG → gourdes HTG (amount / 100).
function toUiType(
  type: (typeof mockTransactions)[number]['type'],
  role: (typeof mockTransactions)[number]['role'],
): Transaction['type'] {  switch (type) {
    case 'DEPOSIT':
      return 'deposit'
    case 'WITHDRAW':
    case 'INTERBANK_OUT':
      return 'withdraw'
    case 'TRANSFER':
    case 'INTERNATIONAL':
      return role === 'RECEIVER' ? 'receive' : 'send'
    case 'CARD_PAYMENT':
    case 'RECHARGE':
    case 'SCHEDULED':
      return 'payment'
    case 'REQUEST':
      return 'receive'
  }
}

function toUiStatus(status: (typeof mockTransactions)[number]['status']): Transaction['status'] {
  switch (status) {
    case 'COMPLETED':
      return 'completed'
    case 'PENDING':
      return 'pending'
    case 'FAILED':
      return 'failed'
  }
}

// Transaction history — sourced exclusively from /data (transactions domain).
// 10 entrées curatées + historique généré déterministe (pagination, rapports).
export const transactions: Transaction[] = [...mockTransactions, ...mockGeneratedTransactions]
  .map((tx) => ({
    id: tx.id,
    type: toUiType(tx.type, tx.role),
    status: toUiStatus(tx.status),
    amountHTG: Math.abs(tx.amount) / 100,
    title: tx.title ?? tx.counterpartyName ?? 'piYès',
    subtitle: tx.subtitle ?? tx.description ?? '',
    counterpartyTag: tx.counterpartyTag,
    method: (tx.method ?? 'piyes') as Transaction['method'],
    note: tx.description,
    dateISO: tx.date,
    reference: tx.reference ?? '',
    intl: tx.type === 'INTERNATIONAL',
  }))
  .sort((a, b) => +new Date(b.dateISO) - +new Date(a.dateISO))

// ---------------------------------- opérations live (post-transaction)
// Chaque succès d'un flux (send/deposit/recharge/interbank/intl/request)
// enregistre une transaction ici : elle apparaît dans Aktivite et le
// reçu /transactions/receipts/{id} devient consultable.
export function recordTransaction(tx: Transaction): Transaction {
  // Miroir BDD : si les soldes avant/après ne sont pas fournis par le flux,
  // on capture l'état actuel du wallet piYès (backend enverra ses valeurs).
  if (tx.balanceBefore === undefined) tx.balanceBefore = currentUser.balanceHTG
  if (tx.balanceAfter === undefined && tx.status !== 'pending') {
    const credit = tx.type === 'receive' || tx.type === 'deposit'
    tx.balanceAfter = credit
      ? tx.balanceBefore + tx.amountHTG
      : tx.balanceBefore - tx.amountHTG
  }
  transactions.unshift(tx)
  // Auto-notify : pousse une notification correspondante.
  const credit = tx.type === 'receive' || tx.type === 'deposit'
  pushNotification({
    id: `nt_live_${Date.now()}`,
    type: credit ? 'money-in' : 'money-out',
    title: credit
      ? `Ou resevwa ${formatShortHTG(tx.amountHTG)}`
      : `Ou voye ${formatShortHTG(tx.amountHTG)}`,
    body: tx.title,
    amount: `${credit ? '+' : '-'}${Math.floor(tx.amountHTG).toLocaleString('fr-FR')} HTG`,
    isRead: false,
    route: 'activity',
    targetId: 'tx-' + tx.id,
    timestamp: new Date().toISOString(),
    data: { txId: tx.id },
  })
  return tx
}
