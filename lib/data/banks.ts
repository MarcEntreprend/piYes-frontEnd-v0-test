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
const LINKED_KEY = 'piyes-linked-accounts'

function loadLinked(): LinkedAccount[] | null {
  try {
    const raw = localStorage.getItem(LINKED_KEY)
    if (raw) return JSON.parse(raw) as LinkedAccount[]
  } catch { /* noop */ }
  return null
}
function persistLinked() {
  try { localStorage.setItem(LINKED_KEY, JSON.stringify(linkedAccounts)) } catch { /* noop */ }
}

const initialLinked = mockLinkedAccounts.map((a) => ({
  id: a.id,
  kind: a.kind as LinkedAccount['kind'],
  name: a.name,
  shortName: a.shortName,
  masked: a.masked,
  balanceHTG: a.balance != null ? a.balance / 100 : undefined,
  primary: a.primary,
  logoColor: a.logoColor ?? 'primary',
}))

export const linkedAccounts: LinkedAccount[] = (() => {
  if (typeof window !== 'undefined') {
    const saved = loadLinked()
    if (saved && saved.length > 0) return saved
  }
  return initialLinked
})()

export function addLinkedAccount(opts: { kind: 'moncash' | 'bank'; bankId?: string; phone?: string }): LinkedAccount | null {
  if (opts.kind === 'moncash') {
    const digits = (opts.phone ?? '').replace(/\D/g, '').slice(-8)
    if (digits.length < 8) return null
    const masked = `+509 ${digits.slice(0, 4)} ${digits.slice(4)}`
    if (linkedAccounts.some((a) => a.masked === masked)) return null
    const acc: LinkedAccount = {
      id: `acct_${Date.now()}`,
      kind: 'moncash',
      name: 'MonCash',
      shortName: 'MonCash',
      masked,
      balanceHTG: 0,
      primary: linkedAccounts.length === 0,
      logoColor: 'chart-3',
    }
    linkedAccounts.push(acc)
    persistLinked()
    return acc
  }
  const opt = bankOptions.find((b) => b.id === opts.bankId)
  if (!opt) return null
  if (linkedAccounts.some((a) => a.shortName === opt.shortName)) return null
  const acc: LinkedAccount = {
    id: `acct_${Date.now()}`,
    kind: 'bank',
    name: opt.name,
    shortName: opt.shortName,
    masked: `•••• ${String(Math.floor(1000 + Math.random()*9000))}`,
    balanceHTG: 0,
    primary: linkedAccounts.length === 0,
    logoColor: opt.logoColor,
  }
  linkedAccounts.push(acc)
  persistLinked()
  return acc
}

export function removeLinkedAccount(id: string) {
  const i = linkedAccounts.findIndex((a) => a.id === id)
  if (i >= 0) { linkedAccounts.splice(i, 1); persistLinked() }
}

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
