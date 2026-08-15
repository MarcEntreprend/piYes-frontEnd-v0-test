// Mock data for the Services domain (openapi.yaml tag: Services).
// Base path: `/api/v1/services/*`
import type { ServicePay, ServiceProvider } from './types'

// ------------------------------------------------ /services/list (GET)

export const mockServiceProviders: ServiceProvider[] = [
  {
    id: 'svc_001',
    name: 'Digicel — Rechaj',
    tag: '@digicel',
    category: 'mobile-recharge',
    logoColor: 'accent',
  },
  {
    id: 'svc_002',
    name: 'Natcom — Rechaj',
    tag: '@natcom',
    category: 'mobile-recharge',
    logoColor: 'chart-1',
  },
  {
    id: 'svc_003',
    name: 'Électricité d’Haïti (EDH)',
    tag: '@edh',
    category: 'electricity',
    logoColor: 'chart-3',
  },
  {
    id: 'svc_004',
    name: 'DINEPA — Dlo',
    tag: '@dinepa',
    category: 'water',
    logoColor: 'chart-4',
  },
  {
    id: 'svc_005',
    name: 'Digicel — Boks Entènèt',
    tag: '@digicel-boks',
    category: 'internet',
    logoColor: 'accent',
  },
  {
    id: 'svc_006',
    name: 'Assurance Maladie',
    tag: '@assurance',
    category: 'insurance',
    logoColor: 'chart-2',
  },
  {
    id: 'svc_007',
    name: 'Natcom — Boks Entènèt',
    tag: '@natcom-boks',
    category: 'internet',
    logoColor: 'chart-1',
  },
]

// ---------------------------------------------------- /services/pay (POST)

export const mockServicePay: ServicePay = {
  providerTag: '@digicel',
  amount: 85000, // 850 HTG en centimes
  description: 'Achte minit',
}

export const mockServicePaid = {
  message: 'Peman an fèt.',
  transaction: {
    id: 'tx_svc_001',
    type: 'RECHARGE',
    amount: 85000,
    description: 'Achte minit',
    date: '2026-08-13T14:30:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Digicel — Rechaj',
    status: 'COMPLETED',
  },
}
