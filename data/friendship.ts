// Mock data for the Friendship domain (openapi.yaml tag: Friendship).
// Base path: `/api/v1/friendship/*`
import type { FriendshipRequest, FriendshipStatusResponse } from './types'

// ------------------------------------------------ /friendship/request (POST)

export const mockFriendshipRequest: FriendshipRequest = {
  id: 'fr_001',
  from: {
    id: 'usr_001',
    name: 'Naïka Jean-Baptiste',
    tag: '@naika',
    avatarUrl: '/placeholder-user.jpg',
  },
  to: {
    id: 'usr_003',
    name: 'Rose-Berline Casimir',
    tag: '@roseb',
  },
  status: 'PENDING',
  createdAt: '2026-08-13T14:00:00.000Z',
}

export const mockFriendshipRequestSent = {
  message: 'Demann lan voye.',
  request: mockFriendshipRequest,
}

// -------------------------------------------------- /friendship/accept (POST)

export const mockFriendshipAccepted = {
  message: 'Ou aksepte demann lan.',
  request: { ...mockFriendshipRequest, status: 'ACCEPTED' as const },
}

// -------------------------------------------------- /friendship/cancel (DELETE)

export const mockFriendshipCancelled = {
  message: 'Demann lan anile.',
}

// --------------------------------------------------- /friendship/status (GET)

export const mockFriendshipStatus: FriendshipStatusResponse = {
  status: 'friends',
}

// Demande en attente que l'utilisateur a reçues (feed).
export const mockIncomingFriendshipRequests: FriendshipRequest[] = [
  {
    id: 'fr_010',
    from: {
      id: 'usr_010',
      name: 'Marie-Claire Étienne',
      tag: '@mariette',
      avatarUrl: '/placeholder-user.jpg',
    },
    to: {
      id: 'usr_001',
      name: 'Naïka Jean-Baptiste',
      tag: '@naika',
    },
    status: 'PENDING',
    createdAt: '2026-08-12T09:15:00.000Z',
  },
  {
    id: 'fr_011',
    from: {
      id: 'usr_011',
      name: 'Ronald François',
      tag: '@ronald',
      avatarUrl: '/placeholder-user.jpg',
    },
    to: {
      id: 'usr_001',
      name: 'Naïka Jean-Baptiste',
      tag: '@naika',
    },
    status: 'PENDING',
    createdAt: '2026-08-11T18:30:00.000Z',
  },
]
