import type { BankOption, LinkedAccount, Transaction } from '@/lib/types'
import {
  mockBanksAvailable,
  mockLinkedAccounts,
  mockBankTransactions,
  mockWithdrawAgents,
} from '@/data'
import { transactions as liveTransactions } from '@/lib/data/transactions'
// Haitian banks + MonCash available for linking.
// Sourced exclusively from /data (banks domain).
export const bankOptions: BankOption[] = mockBanksAvailable.map((b) => ({
  id: b.id,
  name: b.name,
  shortName: b.shortName,
  logoColor: b.logoColor ?? 'primary',
}))

// Accounts the current user has already linked.
// Centimes HTG → gourdes HTG for the displayed balance.
export const linkedAccounts: LinkedAccount[] = mockLinkedAccounts.map((a) => ({
  id: a.id,
  kind: a.kind,
  name: a.name,
  shortName: a.shortName,
  masked: a.masked,
  balanceHTG: a.balance != null ? a.balance / 100 : undefined,
  primary: a.primary,
  logoColor: a.logoColor ?? 'primary',
}))

// Agents / ATM pour le retrait cash — sourced exclusively from /data.
export const withdrawAgents = mockWithdrawAgents

// ---------------------------------- soldes mutables + code de retrait

/** Débite un compte lié (montant en HTG positif). Retourne false si solde insuffisant. */
export function debitLinkedAccount(id: string, amountHTG: number): boolean {
  const a = linkedAccounts.find((x) => x.id === id)
  if (!a || a.balanceHTG == null || a.balanceHTG < amountHTG) return false
  a.balanceHTG -= amountHTG
  return true
}

/** Crédite un compte lié (montant en HTG positif). */
export function creditLinkedAccount(id: string, amountHTG: number) {
  const a = linkedAccounts.find((x) => x.id === id)
  if (a && a.balanceHTG != null) a.balanceHTG += amountHTG
}

// TODO(backend): générer + signer côté serveur (POST /transactions/withdraw).
export function generateWithdrawCode(): string {
  return `PY-WD-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

// Transactions of a linked bank account — mocks + opérations live
// (interbank/intl/deposit enregistrées avec accountId) pour rester cohérent
// avec History après une transaction réelle.
export function bankTransactions(accountId: string): Transaction[] {
  const fromMocks: Transaction[] = mockBankTransactions
    .filter((t) => t.accountId === accountId)
    .map((t) => ({
      id: t.id,
      type: mapBankType(t.type, t.role),
      status: t.status === 'COMPLETED' ? 'completed' : t.status === 'PENDING' ? 'pending' : 'failed',
      amountHTG: Math.abs(t.amount) / 100,
      title: t.title ?? t.counterpartyName ?? 'Bank',
      subtitle: t.subtitle ?? t.description ?? '',
      method: (t.method ?? 'bank') as Transaction['method'],
      note: t.description,
      dateISO: t.date,
      reference: t.reference ?? '',
    }))

  const fromLive = liveTransactions.filter((t) => t.accountId === accountId)

  return [...fromMocks, ...fromLive].sort(
    (a, b) => +new Date(b.dateISO) - +new Date(a.dateISO),
  )
}

function mapBankType(
  type: (typeof mockBankTransactions)[number]['type'],
  role: (typeof mockBankTransactions)[number]['role'],
): Transaction['type'] {
  switch (type) {
    case 'DEPOSIT':
      return 'deposit'
    case 'WITHDRAW':
    case 'INTERBANK_OUT':
      return role === 'RECEIVER' ? 'receive' : 'withdraw'
    default:
      return role === 'RECEIVER' ? 'receive' : 'send'
  }
}
