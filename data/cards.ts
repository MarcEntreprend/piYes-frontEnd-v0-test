// Mock data for the Cards domain (openapi.yaml — CARD_PAYMENT / cartes virtuelles).
// Complète le tag Banks : hub de cartes virtuelles piYès.
import type { VirtualCard } from './types'

// ------------------------------------------------- cartes virtuelles (GET)

export const mockVirtualCards: VirtualCard[] = [
  {
    id: 'card_001',
    kind: 'multi',
    nameOnCard: 'Naïka J-B',
    lastFour: '5214',
    expiry: '09/28',
    cvv: '417',
    frozen: false,
    colorToken: 'primary',
    brand: 'piyes',
    createdAt: '2026-06-15T10:00:00.000Z',
  },
  {
    id: 'card_002',
    kind: 'temp',
    nameOnCard: 'Achat temporaire',
    lastFour: '8837',
    expiry: '08/26',
    cvv: '902',
    frozen: false,
    colorToken: 'chart-2',
    brand: 'mastercard',
    createdAt: '2026-08-12T14:30:00.000Z',
  },
  {
    id: 'card_003',
    kind: 'multi',
    nameOnCard: 'Abonnements',
    lastFour: '1046',
    expiry: '01/29',
    cvv: '558',
    frozen: true,
    colorToken: 'chart-5',
    brand: 'piyes',
    createdAt: '2026-07-02T09:00:00.000Z',
  },
]

// --------------------------------------------- création de carte (POST)

export const mockCardCreated: VirtualCard = {
  id: 'card_004',
  kind: 'temp',
  nameOnCard: 'Kat 24è',
  lastFour: '7712',
  expiry: '08/26',
  cvv: '330',
  frozen: false,
  colorToken: 'chart-3',
  brand: 'piyes',
  createdAt: '2026-08-13T12:00:00.000Z',
}

export const mockCardFrozenMessage = { message: 'Estati kat la mete ajou.' }
export const mockCardDeletedMessage = { message: 'Kat la efase.' }

export const mockCardColors: { token: string; hex: string; label: string }[] = [
  { token: 'primary', hex: '#3B63D8', label: 'Blè piYès' },
  { token: 'chart-1', hex: '#3B63D8', label: 'Blè nèt' },
  { token: 'chart-2', hex: '#E07038', label: 'Koray' },
  { token: 'chart-3', hex: '#3FA973', label: 'Vè' },
  { token: 'chart-5', hex: '#8A57C4', label: 'Vyolèt' },
]
