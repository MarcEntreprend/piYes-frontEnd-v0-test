// Mock data for the Banks domain (openapi.yaml tag: Banks).
// Base path: `/api/v1/banks/*`
// NOTE: montants en CENTIMES de gourde HTG (entiers) pour les soldes de comptes.
import type { BankOption, LinkedAccount, BankLinkRequest } from './types'

// -------------------------------------------- /banks/available (GET)

export const mockBanksAvailable: BankOption[] = [
  { id: 'bk_unibank', name: 'Unibank', shortName: 'UNI', logoColor: 'chart-1' },
  { id: 'bk_sogebank', name: 'Sogebank', shortName: 'SGB', logoColor: 'chart-3' },
  { id: 'bk_bnc', name: 'Banque Nationale de Crédit', shortName: 'BNC', logoColor: 'chart-2' },
  { id: 'bk_capital', name: 'Capital Bank', shortName: 'CAP', logoColor: 'chart-5' },
  { id: 'bk_buh', name: 'BUH', shortName: 'BUH', logoColor: 'chart-4' },
  { id: 'bk_citi', name: 'Citibank Haïti', shortName: 'CITI', logoColor: 'chart-1' },
]

// Comptes liés de l'utilisateur courant.
export const mockLinkedAccounts: LinkedAccount[] = [
  {
    id: 'acct_001',
    kind: 'moncash',
    bankId: 'bk_moncash',
    name: 'MonCash (Digicel)',
    shortName: 'MC',
    masked: '•••• 88',
    balance: 1240000, // 12 400 HTG
    primary: true,
    status: 'ACTIVE',
    linkedAt: '2026-07-01T10:00:00.000Z',
    logoColor: 'accent',
  },
  {
    id: 'acct_002',
    kind: 'bank',
    bankId: 'bk_unibank',
    name: 'Unibank',
    shortName: 'UNI',
    masked: '•••• 4021',
    balance: 15630000, // 156 300 HTG
    primary: false,
    status: 'ACTIVE',
    linkedAt: '2026-07-02T11:00:00.000Z',
    logoColor: 'chart-1',
  },
  {
    id: 'acct_003',
    kind: 'bank',
    bankId: 'bk_sogebank',
    name: 'Sogebank',
    shortName: 'SGB',
    masked: '•••• 7788',
    balance: 0,
    primary: false,
    status: 'ACTIVE',
    linkedAt: '2026-07-03T12:00:00.000Z',
    logoColor: 'chart-3',
  },
]

// -------------------------------------- retrait cash — agents & ATM

export type WithdrawAgent = {
  id: string
  name: string
  kind: 'agency' | 'atm'
  distanceKm: number
  open: boolean
}

export const mockWithdrawAgents: WithdrawAgent[] = [
  { id: 'ag_001', name: 'Ajan Siti Solèy — Delmas 33', kind: 'agency', distanceKm: 0.8, open: true },
  { id: 'ag_002', name: 'ATM Unibank — Petyonvil', kind: 'atm', distanceKm: 1.6, open: true },
  { id: 'ag_003', name: 'Ajan Kach Fò — Kwadèbouke', kind: 'agency', distanceKm: 3.2, open: false },
  { id: 'ag_004', name: 'ATM Sogebank — Ayewopò', kind: 'atm', distanceKm: 5.4, open: true },
]

// ----------------------------------------------------- /banks/link (POST)

export const mockBankLinkRequest: BankLinkRequest = {
  bankId: 'bk_unibank',
  username: 'naika.jb',
  password: '********',
}

export const mockBankLinked = {
  message: 'Kont ou konekte.',
  account: mockLinkedAccounts[1],
}

// ------------------------------------------------ /banks/{id} (DELETE)

export const mockBankUnlinked = {
  message: 'Kont ou dekonekte. Solde a konsève.',
}

// -------------------------------------- /banks/{id}/transactions (GET)

export const mockBankTransactions = [
  {
    id: 'btx_001',
    type: 'WITHDRAW',
    amount: 750000, // 7 500 HTG en centimes
    description: 'Retrè Unibank',
    date: '2026-08-11T08:05:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Unibank',
    status: 'PENDING',
    accountId: 'acct_002',
    title: 'Retrè Unibank',
    subtitle: 'N ap trete...',
    method: 'bank',
    reference: 'PY-4432-WD90',
  },
  {
    id: 'btx_002',
    type: 'DEPOSIT',
    amount: 1000000, // 10 000 HTG en centimes
    description: 'Recharge kont ou',
    date: '2026-08-10T09:00:00.000Z',
    role: 'RECEIVER',
    counterpartyName: 'piYès',
    status: 'COMPLETED',
    accountId: 'acct_002',
    title: 'Depo piYès',
    subtitle: 'Recharge kont ou',
    method: 'piyes',
    reference: 'PY-8802-DP21',
  },
  {
    id: 'btx_003',
    type: 'INTERBANK_OUT',
    amount: 600000, // 6 000 HTG en centimes
    description: 'Vwayaj Papa',
    date: '2026-08-07T16:40:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Sogebank',
    status: 'COMPLETED',
    accountId: 'acct_002',
    title: 'Vwayaj Papa',
    subtitle: 'Transfè Sogebank',
    method: 'bank',
    reference: 'PY-1011-IB33',
  },
  {
    id: 'btx_004',
    type: 'INTERBANK_OUT',
    amount: 120000, // 1 200 HTG en centimes
    description: 'Lwaye kamyon',
    date: '2026-08-08T12:30:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Unibank',
    status: 'COMPLETED',
    accountId: 'acct_003',
    title: 'Lwaye kamyon',
    subtitle: 'Transfè entèbancaire',
    method: 'bank',
    reference: 'PY-0999-IB44',
  },
  {
    id: 'btx_005',
    type: 'DEPOSIT',
    amount: 200000, // 2 000 HTG en centimes
    description: 'Depo lajan',
    date: '2026-08-06T10:15:00.000Z',
    role: 'RECEIVER',
    counterpartyName: 'piYès',
    status: 'COMPLETED',
    accountId: 'acct_003',
    title: 'Depo piYès',
    subtitle: 'Recharge kont ou',
    method: 'piyes',
    reference: 'PY-0777-DP08',
  },
]
