import type { BankOption, LinkedAccount } from '@/lib/types'

// Haitian banks + MonCash available for linking.
export const bankOptions: BankOption[] = [
  { id: 'bk_unibank', name: 'Unibank', shortName: 'UNI', logoColor: 'chart-1' },
  { id: 'bk_sogebank', name: 'Sogebank', shortName: 'SGB', logoColor: 'chart-3' },
  { id: 'bk_bnc', name: 'Banque Nationale de Crédit', shortName: 'BNC', logoColor: 'chart-2' },
  { id: 'bk_capital', name: 'Capital Bank', shortName: 'CAP', logoColor: 'chart-5' },
  { id: 'bk_buh', name: 'BUH', shortName: 'BUH', logoColor: 'chart-4' },
  { id: 'bk_citi', name: 'Citibank Haïti', shortName: 'CITI', logoColor: 'chart-1' },
]

// Accounts the current user has already linked.
export const linkedAccounts: LinkedAccount[] = [
  {
    id: 'la_001',
    kind: 'moncash',
    name: 'MonCash (Digicel)',
    shortName: 'MC',
    masked: '•••• 88',
    balanceHTG: 12400,
    primary: true,
    logoColor: 'accent',
  },
  {
    id: 'la_002',
    kind: 'bank',
    name: 'Unibank',
    shortName: 'UNI',
    masked: '•••• 4021',
    balanceHTG: 156300,
    primary: false,
    logoColor: 'chart-1',
  },
  {
    id: 'la_003',
    kind: 'bank',
    name: 'Sogebank',
    shortName: 'SGB',
    masked: '•••• 7788',
    primary: false,
    logoColor: 'chart-3',
  },
]
