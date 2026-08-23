import type { BankOption, LinkedAccount, Transaction } from '@/lib/types'
import {
  mockBanksAvailable,
  mockLinkedAccounts,
  mockBankTransactions,
  mockWithdrawAgents,
} from '@/data'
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

// Transactions of a linked bank account — sourced exclusively from /data.
export function bankTransactions(accountId: string): Transaction[] {
  return mockBankTransactions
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
