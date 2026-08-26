// Mock data for the Promotions domain (openapi.yaml tag: Promotions).
// Base path: `/api/v1/promotions (GET)
import type { Promotion } from './types'

export const mockLoyalty = {
  points: 1250,
  nextTierPoints: 2000,
  tier: 'Gold',
  nextTier: 'Gold',
  rewards: [
    { id: 'rw_1', title: '500 HTG kachbak', cost: 2000 },
    { id: 'rw_2', title: '1 Mois Mid gratis', cost: 3500 },
  ],
}

export const mockPromotions: Promotion[] = [
  {
    id: 'promo_001',
    title: '50% kachbak sou rechaj',
    subtitle: 'Rechaje minit Digicel jiska 15 goud kachbak.',
    code: 'KACHBAK50',
    startsAt: '2026-08-01T00:00:00.000Z',
    endsAt: '2026-08-31T23:59:59.000Z',
    active: true,
  },
  {
    id: 'promo_002',
    title: 'Pran 100 HTG gratis',
    subtitle: 'Envite yon zanmi sou piYès, tou de moun resevwa 100 HTG.',
    code: 'INVITE100',
    startsAt: '2026-07-01T00:00:00.000Z',
    endsAt: '2026-12-31T23:59:59.000Z',
    active: true,
  },
  {
    id: 'promo_003',
    title: '1e depo jiska 10%',
    subtitle: 'Premye depo ou nan bank yon aji, jiska 10% bonis.',
    code: 'DEPO10',
    startsAt: '2026-06-01T00:00:00.000Z',
    endsAt: '2026-09-30T23:59:59.000Z',
    active: true,
  },
  {
    id: 'promo_004',
    title: 'Fidelite manje midi',
    subtitle: 'Peye nan manje midi a ak QR, jwenn pwen doub.',
    startsAt: '2026-08-10T00:00:00.000Z',
    endsAt: '2026-08-24T23:59:59.000Z',
    active: false,
  },
]
