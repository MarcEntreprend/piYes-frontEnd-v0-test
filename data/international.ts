// Mock data for international transfers (openapi.yaml — POST /transactions/international).
// Écran InternationalProviders : choix du prestataire avant le formulaire.
import type { InternationalProvider } from './types'

// ------------------------------------------------- prestataires (GET)

export const mockInternationalProviders: InternationalProvider[] = [
  {
    id: 'prov_piyes',
    name: 'piYès International',
    description: 'Vireman dirèktyon nan bous piYès ou — rapid, pri fiks.',
    badge: 'Rekòmande',
    route: 'international-transfer',
  },
  {
    id: 'prov_wise',
    name: 'Wise',
    description: 'Tcheke change entènasyonal ak frè ba.',
    route: null,
  },
  {
    id: 'prov_moneygram',
    name: 'MoneyGram',
    description: 'Retire kash nan plis pase 200 peyi.',
    route: null,
  },
  {
    id: 'prov_westernunion',
    name: 'Western Union',
    description: 'Transfè kash mondyal, disponib 24/7.',
    route: null,
  },
]

export const mockInternationalTransferSent = {
  message: 'Vireman entènasyonal lan inisye.',
  reference: 'PY-INTL-7741',
  status: 'PENDING',
}
