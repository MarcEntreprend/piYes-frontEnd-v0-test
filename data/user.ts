// Mock data for the User domain (openapi.yaml tag: User).
// Base path: `/api/v1/user/*`
import type {
  UpdateProfileRequest,
  PinRequest,
  PrivacySettings,
  SecondaryKey,
  UserSearchResult,
  QrPayload,
} from './types'

// ------------------------------------------------ /user/sync (GET)

export const mockUserSync = {
  user: {
    id: 'usr_001',
    name: 'Naïka Jean-Baptiste',
    tag: '@naika',
    email: 'naika.jb@gmail.com',
    phone: '+509 3 44 12 88',
    accountNumber: 'PY-0017-4421',
    avatarUrl: '/placeholder-user.jpg',
    balance: 48250.75,
    isDeviceVerified: true,
    hasPin: true,
    initials: 'NJ',
    avatarColor: 'primary',
    verified: true,
  },
  accounts: [
    {
      id: 'acct_001',
      kind: 'piyes',
      masked: 'PY-0017-4421',
      balance: 48250.75,
      primary: true,
    },
  ],
  transactions: [],
  contacts: [],
  notifications: [],
}

// --------------------------------------------------- /user/tag (GET)

export const mockUserTag = {
  tag: '@naika',
}

// ------------------------------------------------ /user/search?q= (GET)

export const mockUserSearch: UserSearchResult[] = [
  {
    id: 'usr_002',
    name: 'Woodline Pierre',
    tag: '@woodline',
    phone: '+509 3 71 09 22',
    avatarUrl: '/placeholder-user.jpg',
  },
  {
    id: 'usr_003',
    name: 'Rose-Berline Casimir',
    tag: '@roseb',
    phone: '+509 4 12 88 01',
    avatarUrl: '/placeholder-user.jpg',
  },
  {
    id: 'usr_004',
    name: 'Jonas Alcindor',
    tag: '@jonas',
    phone: '+509 3 90 55 47',
  },
]

// --------------------------------------------------- /user/pin (POST)

export const mockPinRequest: PinRequest = {
  pin: '1234',
}

export const mockPinSet = {
  message: 'Kòd sekrè ou anrejistre.',
}

export const mockPinVerified = {
  message: 'Kòd sekrè a valide.',
}

// --------------------------------------------------- /user/keys (POST / GET)

export const mockSecondaryKeys: SecondaryKey[] = [
  {
    id: 'key_001',
    type: 'email',
    value: 'naika.jb@gmail.com',
    verified: true,
    isPrimary: true,
    createdAt: '2026-08-01T10:00:00.000Z',
  },
  {
    id: 'key_002',
    type: 'phone',
    value: '+509 3 44 12 88',
    verified: true,
    isPrimary: false,
    createdAt: '2026-08-01T10:05:00.000Z',
  },
]

// --------------------------------- /user/keys/check-tag?q= (GET)

export const mockTagAvailability = {
  tag: '@naika',
  available: false,
}

// --------------------------------------- /user/keys/{id}/verify (POST)

export const mockKeyVerified = {
  message: 'Kle a verifye.',
}

// -------------------------------------------- /user/keys/{id} (DELETE)

export const mockKeyDeleted = {
  message: 'Kle a retire.',
}

// ------------------------------------------- /user/avatar (POST)

export const mockAvatarUpdated = {
  avatarUrl: '/placeholder-user.jpg',
}

// ---------------------------------------------- /user/privacy (POST)

export const mockPrivacySettings: PrivacySettings = {
  showBalance: true,
  showTransactionDetails: true,
  allowTagSearch: true,
  allowPhoneSearch: false,
  receivePromotions: true,
}

export const mockPrivacySaved = {
  message: 'Paramèt yo anrejistre.',
}

// ------------------------------------------------------ /user/qr (GET)

export const mockUserQr: QrPayload = {
  id: 'usr_001',
  name: 'Naïka Jean-Baptiste',
  tag: '@naika',
}

export const mockUserQrEncoded = JSON.stringify(mockUserQr)

// -------------------------------------- /user/by-phones (POST)

export const mockResolveByPhones = {
  resolved: [
    {
      phone: '+509 3 71 09 22',
      user: { id: 'usr_002', name: 'Woodline Pierre', tag: '@woodline' },
    },
    {
      phone: '+509 4 12 88 01',
      user: { id: 'usr_003', name: 'Rose-Berline Casimir', tag: '@roseb' },
    },
  ],
}

// --------------------------- /user/notifications/mark-read (POST)

export const mockNotificationsMarkedRead = {
  message: 'Notifikasyon yo li.',
}

// ------------------------- /user/notifications/mark-all-read (POST)

export const mockNotificationsAllRead = {
  message: 'Tout notifikasyon yo li.',
}

// ------------------------- /user/notifications/unread-count (GET)

export const mockUnreadCount = {
  unreadCount: 2,
}

// ------------------------------- /user/contact-update/{id} (PATCH)

export const mockUserContactUpdated = {
  message: 'Kontak ou mete ajou.',
}

// --------------------------------------------- /user/delete (DELETE)

export const mockUserDeleted = {
  message: 'Kont ou efase definitivman.',
}

// -------------------------------------------- /user/profile (POST)

export const mockUpdateProfileRequest: UpdateProfileRequest = {
  name: 'Naïka Jean-Baptiste',
  phone: '+509 3 44 12 88',
  email: 'naika.jb@gmail.com',
  address: 'Pétion-Ville, Haïti',
  nationality: 'Haïtienne',
  timezone: 'America/Port-au-Prince',
}

export const mockProfileUpdated = {
  message: 'Pwofil ou mete ajou.',
  user: { ...mockUserSync.user, ...mockUpdateProfileRequest },
}
