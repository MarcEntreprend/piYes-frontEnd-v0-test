// Mock data for the Contacts domain (openapi.yaml tag: Contacts).
// Base path: `/api/v1/contacts/*`
import type {
  Contact,
  ContactSuggestion,
  ContactSuggestionsResponse,
  ResolveByPhonesRequest,
} from './types'

// --------------------------------------------------- /contacts (GET)

// Cible de test : tout envoi vers ce contact échoue toujours
// (permet de valider le chemin d'échec de façon déterministe).
// Sera écrasé par les vraies données à la fusion backend.
export const MOCK_ALWAYS_FAIL_TAG = '@steevens'

export const mockContacts: Contact[] = [
  {
    id: 'ct_steevens',
    name: 'Steevens Joseph',
    tag: '@steevens',
    phone: '+509 3 55 55 55',
    initials: 'SJ',
    avatarColor: 'chart-5',
    favorite: false,
    lastSentHTG: 0,
  },
  {
    id: 'ct_001',
    name: 'Woodline Pierre',
    tag: '@woodline',
    phone: '+509 3 71 09 22',
    avatarUrl: '/placeholder-user.jpg',
    favorite: true,
    initials: 'WP',
    avatarColor: 'chart-1',
    lastSentHTG: 2500,
  },
  {
    id: 'ct_002',
    name: 'Rose-Berline Casimir',
    tag: '@roseb',
    phone: '+509 4 12 88 01',
    avatarUrl: '/placeholder-user.jpg',
    favorite: true,
    initials: 'RC',
    avatarColor: 'chart-2',
    lastSentHTG: 3200,
  },
  {
    id: 'ct_003',
    name: 'Jonas Alcindor',
    tag: '@jonas',
    phone: '+509 3 90 55 47',
    favorite: true,
    initials: 'JA',
    avatarColor: 'chart-5',
  },
  {
    id: 'ct_004',
    name: 'Fabiola Désir',
    tag: '@fabiola',
    phone: '+509 4 66 21 90',
    avatarUrl: '/placeholder-user.jpg',
    favorite: false,
    initials: 'FD',
    avatarColor: 'chart-3',
    lastSentHTG: 1000,
  },
  {
    id: 'ct_005',
    name: 'Kervens Louis',
    tag: '@kervens',
    phone: '+509 3 22 47 13',
    favorite: false,
    initials: 'KL',
    avatarColor: 'chart-4',
  },
  {
    id: 'ct_006',
    name: 'Manuela Charles',
    tag: '@manuela',
    phone: '+509 4 80 33 76',
    avatarUrl: '/placeholder-user.jpg',
    favorite: false,
    initials: 'MC',
    avatarColor: 'chart-1',
  },
  {
    id: 'ct_007',
    name: 'Steevens Joseph',
    tag: '@steevens',
    phone: '+509 3 55 90 12',
    favorite: false,
    initials: 'SJ',
    avatarColor: 'chart-2',
  },
]

// -------------------------------------------------- /contacts/sync (POST)

export const mockContactsSynced = {
  message: 'Kontak ou yo senkronize.',
  added: 3,
  updated: 1,
  removed: 0,
  total: mockContacts.length,
}

// ------------------------------------------- /contacts/suggestions (GET)

export const mockContactSuggestions: ContactSuggestion[] = [
  {
    id: 'usr_010',
    name: 'Marie-Claire Étienne',
    tag: '@mariette',
    phone: '+509 3 77 12 09',
    email: 'mariette@gmail.com',
    avatarUrl: '/placeholder-user.jpg',
    isUser: true,
  },
  {
    id: 'usr_011',
    name: 'Ronald François',
    tag: '@ronald',
    phone: '+509 4 55 21 33',
    avatarUrl: '/placeholder-user.jpg',
    isUser: true,
  },
  {
    id: 'usr_012',
    name: 'Djanatha Petit',
    tag: '@djanatha',
    phone: '+509 3 66 90 45',
    isUser: true,
  },
  {
    id: 'usr_013',
    name: 'Sophia Michel',
    tag: '@sophiam',
    phone: '+509 4 23 87 01',
    email: 'sophia.michel@yahoo.com',
    isUser: true,
  },
]

export const mockContactSuggestionsResponse: ContactSuggestionsResponse = {
  suggestions: mockContactSuggestions,
}

// ------------------------------------------- /contacts/update/{id} (POST)

export const mockContactUpdated = {
  message: 'Kontak ou mete ajou.',
}

// ------------------------------------------------ /contacts/{id} (PATCH)

export const mockContactPatched = {
  message: 'Kontak la modifye.',
  contact: mockContacts[0],
}

// ------------------------------------------------ /contacts/{id} (DELETE)

export const mockContactDeleted = {
  message: 'Kontak la efase.',
}

// ------------------------------------------- /user/by-phones (POST body)

export const mockResolveByPhonesRequest: ResolveByPhonesRequest = {
  phones: ['+509 3 71 09 22', '+509 4 12 88 01', '+509 3 22 47 13'],
}
