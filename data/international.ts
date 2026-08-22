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

// ------------------------------------------- pays & taux (GET)

export type IntlCountry = {
  id: string
  name: string
  flag: string
  currency: string
  ratePerHTG: number // 1 HTG = ratePerHTG [currency]
}

export const mockIntlCountries: IntlCountry[] = [
  { id: 'US', name: 'Etazini', flag: '🇺🇸', currency: 'USD', ratePerHTG: 0.0076 },
  { id: 'DO', name: 'Dominikani', flag: '🇩🇴', currency: 'DOP', ratePerHTG: 0.45 },
  { id: 'FR', name: 'Frans', flag: '🇫🇷', currency: 'EUR', ratePerHTG: 0.007 },
  { id: 'CA', name: 'Kanada', flag: '🇨🇦', currency: 'CAD', ratePerHTG: 0.0104 },
  { id: 'BR', name: 'Brezil', flag: '🇧🇷', currency: 'BRL', ratePerHTG: 0.041 },
  { id: 'CL', name: 'Chili', flag: '🇨🇱', currency: 'CLP', ratePerHTG: 7.2 },
]

// ------------------------------------- opérateurs mobile money (rechaj)

export type MobileOperator = {
  id: string
  name: string
  prefixes: string[] // préfixes locaux à 2 chiffres
  colorToken: string
}

export const mockMobileOperators: MobileOperator[] = [
  { id: 'digicel', name: 'Digicel', prefixes: ['31', '32', '33', '34', '36', '37', '38'], colorToken: 'accent' },
  { id: 'natcom', name: 'Natcom', prefixes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'], colorToken: 'chart-1' },
]
