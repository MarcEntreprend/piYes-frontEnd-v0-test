import type { User } from '@/lib/types'
import {
  mockAuthUser,
  mockSecondaryKeys,
  mockPinRequest,
  mockUpdateProfileRequest,
} from '@/data'

// Mutable user store — screens re-read on mount (stack navigation remounts).
// POST /user/profile is mocked here until the backend is wired.
// Avatar persisté en localStorage (dataURL du crop).

const AVATAR_KEY = 'piyes-avatar'

function loadAvatar(): string | undefined {
  try {
    return localStorage.getItem(AVATAR_KEY) ?? undefined
  } catch {
    return undefined
  }
}

const userState: User = {
  id: mockAuthUser.id,
  fullName: mockAuthUser.name,
  tag: mockAuthUser.tag,
  phone: mockAuthUser.phone,
  email: mockAuthUser.email,
  avatarUrl: loadAvatar() ?? mockAuthUser.avatarUrl,
  avatarColor: mockAuthUser.avatarColor ?? 'primary',
  initials: mockAuthUser.initials ?? 'PY',
  verified: mockAuthUser.verified ?? true,
  accountNumber: mockAuthUser.accountNumber,
  balanceHTG: mockAuthUser.balance,
  // PIN hash — dérivé du flag hasPin duAuthUser mock.
  // En production, ce hash vient du backend ; ici on simule par défaut.
  pinHash: mockAuthUser.hasPin ? '1234' : undefined,
  address: mockUpdateProfileRequest.address,
  nationality: mockUpdateProfileRequest.nationality,
}

export const currentUser: User = userState

export function updateUserMock(patch: Partial<User>): User {
  Object.assign(userState, patch)
  if (patch.fullName) {
    userState.initials = patch.fullName
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
  }
  // Avatar persisté (dataURL ou URL).
  if (patch.avatarUrl !== undefined) {
    try {
      if (patch.avatarUrl) localStorage.setItem(AVATAR_KEY, patch.avatarUrl)
      else localStorage.removeItem(AVATAR_KEY)
    } catch {
      /* noop */
    }
  }
  return userState
}

// Secondary keys (email / phone / tag) — /data (user domain).
export const secondaryKeys = mockSecondaryKeys

// ------------------------------------------------------- PIN verification
// POST /user/pin/verify — mocked until the backend is wired.
// Mutable : le changement de PIN (Security) met à jour cette valeur.

let currentPin = mockPinRequest.pin

export function getDemoPin(): string {
  return currentPin
}

export function setDemoPin(pin: string) {
  currentPin = pin
}

export async function verifyPinMock(pin: string): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 400))
  return pin === currentPin
}
