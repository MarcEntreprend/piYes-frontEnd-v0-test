import type { BankOption, LinkedAccount } from '@/lib/types'
import { mockBanksAvailable, mockLinkedAccounts } from '@/data'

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
export const linkedAccounts: LinkedAccount[] = mockLinkedAccounts.map((a) => ({
  id: a.id,
  kind: a.kind,
  name: a.name,
  shortName: a.shortName,
  masked: a.masked,
  balanceHTG: a.balance != null ? a.balance / 100 : undefined,
  primary: a.primary,
  logoColor: a.logoColor ?? 'primary',
}))
