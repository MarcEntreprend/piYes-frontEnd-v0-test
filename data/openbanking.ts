// Mock data for the OpenBanking domain (openapi.yaml tag: OpenBanking).
// OBP v3.1.0 — publiques via X-API-Key ou Bearer. Racine: `/obp/v3.1.0/*`
import type { ApiKey, ApiKeyCreated, ObpBank, ObpAccount, ObpTransaction } from './types'

// ------------------------------------------- /obp/v3.1.0/keys (POST)

export const mockApiKeyCreated: ApiKeyCreated = {
  id: 'key_obp_001',
  name: 'App Komèsan Machann',
  apiKey: 'pyk_live_4f2a9c81d6b3e0a7', // brute, affichée une seule fois
  status: 'ACTIVE',
  createdAt: '2026-08-13T08:00:00.000Z',
}

// -------------------------------------------- /obp/v3.1.0/keys (GET)

export const mockApiKeys: ApiKey[] = [
  {
    id: 'key_obp_001',
    name: 'App Komèsan Machann',
    status: 'ACTIVE',
    createdAt: '2026-08-13T08:00:00.000Z',
    lastUsedAt: '2026-08-13T09:10:00.000Z',
  },
  {
    id: 'key_obp_002',
    name: 'Portail Facturation EDH',
    status: 'ACTIVE',
    createdAt: '2026-07-20T14:00:00.000Z',
    lastUsedAt: '2026-08-12T18:02:00.000Z',
  },
  {
    id: 'key_obp_003',
    name: 'Ancien prototype',
    status: 'REVOKED',
    createdAt: '2026-06-01T09:00:00.000Z',
  },
]

// ------------------------------------------- /obp/v3.1.0/keys/{id} (DELETE)

export const mockApiKeyRevoked = {
  message: 'Kle a revoke.',
}

// -------------------------------------------- /obp/v3.1.0/banks (GET)

export const mockObpBanks: ObpBank[] = [
  { id: 'bk_unibank', short_name: 'UNI', full_name: 'Unibank S.A.' },
  { id: 'bk_sogebank', short_name: 'SGB', full_name: 'Sogebank S.A.' },
  { id: 'bk_bnc', short_name: 'BNC', full_name: 'Banque Nationale de Crédit' },
  { id: 'bk_capital', short_name: 'CAP', full_name: 'Capital Bank S.A.' },
  { id: 'bk_buh', short_name: 'BUH', full_name: 'Banque de l’Union Haïtienne' },
  { id: 'bk_citi', short_name: 'CITI', full_name: 'Citibank Haïti' },
]

// ---------------------------------- /obp/v3.1.0/accounts/public (GET)

export const mockObpPublicAccounts: ObpAccount[] = [
  {
    id: 'acct_pub_001',
    bank_id: 'bk_unibank',
    label: 'Compte courant — Naïka J-B',
    number: '4021-4455-8890',
    balance: { currency: 'HTG', amount: '156300.00' },
    owners: [{ id: 'usr_001', name: 'Naïka Jean-Baptiste' }],
  },
  {
    id: 'acct_pub_002',
    bank_id: 'bk_sogebank',
    label: 'Compte épargne',
    number: '7788-1200-3345',
    balance: { currency: 'HTG', amount: '98400.00' },
    owners: [{ id: 'usr_003', name: 'Rose-Berline Casimir' }],
  },
]

// ----- /obp/v3.1.0/banks/{bankId}/accounts/{accountId}/{viewId}/transactions (GET)

export const mockObpTransactions: ObpTransaction[] = [
  {
    id: 'obp_tx_001',
    bank_id: 'bk_unibank',
    account_id: 'acct_pub_001',
    amount: { currency: 'HTG', amount: '-7500.00' },
    description: 'Retrè Unibank',
    completed: '2026-08-11T08:05:00.000Z',
    counterparty: { name: 'Unibank' },
  },
  {
    id: 'obp_tx_002',
    bank_id: 'bk_unibank',
    account_id: 'acct_pub_001',
    amount: { currency: 'HTG', amount: '10000.00' },
    description: 'Recharge kont ou',
    completed: '2026-08-10T09:00:00.000Z',
    counterparty: { name: 'piYès' },
  },
]
