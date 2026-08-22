import type { User } from '@/lib/types'
import { mockAuthUser, mockSecondaryKeys } from '@/data'

// Current user — sourced exclusively from /data (auth domain).
export const currentUser: User = {
  id: mockAuthUser.id,
  fullName: mockAuthUser.name,
  tag: mockAuthUser.tag,
  phone: mockAuthUser.phone,
  email: mockAuthUser.email,
  avatarUrl: mockAuthUser.avatarUrl,
  avatarColor: mockAuthUser.avatarColor ?? 'primary',
  initials: mockAuthUser.initials ?? 'PY',
  verified: mockAuthUser.verified ?? true,
  accountNumber: mockAuthUser.accountNumber,
  balanceHTG: mockAuthUser.balance,
}

// Secondary keys (email / phone / tag) — /data (user domain).
export const secondaryKeys = mockSecondaryKeys
