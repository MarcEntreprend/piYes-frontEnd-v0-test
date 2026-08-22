import { mockIncomingFriendshipRequests, mockFriendshipStatus } from '@/data'
import type { FriendshipRequest, FriendshipStatusResponse } from '@/lib/types'

// Mutable friendship store — POST /friendship/* mocked in-session.
export type FriendState = 'none' | 'outgoing' | 'incoming' | 'friends'

export const incomingFriendshipRequests: FriendshipRequest[] = [
  ...mockIncomingFriendshipRequests,
]

const friendStates = new Map<string, FriendState>([
  ['ct_001', 'friends'],
  ['usr_002', 'friends'],
])

export function friendshipStatus(_contactId?: string): FriendshipStatusResponse {
  void _contactId
  return mockFriendshipStatus
}

export function getFriendship(contactId: string): FriendState {
  if (incomingFriendshipRequests.some((r) => r.from.id === contactId)) return 'incoming'
  return friendStates.get(contactId) ?? 'none'
}

/** POST /friendship/request */
export function requestFriendship(contactId: string): FriendState {
  friendStates.set(contactId, 'outgoing')
  return 'outgoing'
}

/** POST /friendship/accept — accepte une demande entrante. */
export function acceptFriendship(requestId: string): boolean {
  const i = incomingFriendshipRequests.findIndex((r) => r.id === requestId)
  if (i < 0) return false
  const [req] = incomingFriendshipRequests.splice(i, 1)
  friendStates.set(req.from.id, 'friends')
  return true
}

/** DELETE /friendship/cancel — annule une demande sortante/refuse une entrante. */
export function cancelFriendship(contactId: string): FriendState {
  const i = incomingFriendshipRequests.findIndex((r) => r.from.id === contactId)
  if (i >= 0) incomingFriendshipRequests.splice(i, 1)
  friendStates.set(contactId, 'none')
  return 'none'
}

/** Retire un ami existant. */
export function removeFriendship(contactId: string): FriendState {
  friendStates.set(contactId, 'none')
  return 'none'
}
