import type { User } from '@/lib/types'
import { mockAuthUser } from '@/data'

// Current user — sourced exclusively from /data (auth domain).
export const currentUser: User = {
  id: mockAuthUser.id,
  fullName: mockAuthUser.name,
  tag: mockAuthUser.tag,
  phone: mockAuthUser.phone,
  email: mockAuthUser.email,
  avatarColor: mockAuthUser.avatarColor ?? 'primary',
  initials: mockAuthUser.initials ?? 'PY',
  verified: mockAuthUser.verified ?? true,
  balanceHTG: mockAuthUser.balance,
}
