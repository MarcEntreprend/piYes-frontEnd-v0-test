// Mock data for subscription plans (v0 Plans.tsx — abonnements Club piYès).
// Base: `/api/v1/plans` (hors spec actuelle — UI domain).

export type Plan = {
  id: 'basic' | 'low' | 'mid' | 'high'
  name: string
  priceHTG: number // par mois
  estimatedValueHTG: number
  benefits: string[]
  popular?: boolean
}

export const mockPlans: Plan[] = [
  {
    id: 'basic',
    name: 'Basic',
    priceHTG: 0,
    estimatedValueHTG: 0,
    benefits: [
      'Voye / resevwa san frè',
      'Rechaj telefòn',
      'Depo ak retrè MonCash & bank',
    ],
  },
  {
    id: 'low',
    name: 'Low',
    priceHTG: 150,
    estimatedValueHTG: 250,
    benefits: ['Tout sa Basic genyen', 'Kat vityèl (2)', 'Rapò mwa PDF', 'Sipò priyorite'],
  },
  {
    id: 'mid',
    name: 'Mid',
    priceHTG: 400,
    estimatedValueHTG: 700,
    benefits: [
      'Tout sa Low genyen',
      'Kat vityèl (5)',
      'Vireman entènasyonal redwi 50 %',
      'Kachbak 1 % chak peman',
    ],
    popular: true,
  },
  {
    id: 'high',
    name: 'High',
    priceHTG: 1000,
    estimatedValueHTG: 1800,
    benefits: [
      'Tout sa Mid genyen',
      'Kat vityèl ilimite',
      'Vireman entènasyonal gratis',
      'Manadjè kont dedye',
      'Avans kach jiska 5 000 HTG',
    ],
  },
]

export const mockPlanSubscribed = {
  message: 'Abònman ou aktif!',
}
