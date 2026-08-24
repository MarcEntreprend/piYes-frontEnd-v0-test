// Shared types mirroring the piYès OpenAPI (v1.0.0) schemas.
// Every mock payload below matches the shape the API returns / expects.
// Base path: `/api/v1`

export type ApiError = {
  error: {
    message: string
    code?: string
  }
}

// ---------------------------------------------------------------- AUTH

export type SignupRequest = {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  password: string
  device?: string
  accountType?: 'individual' | 'business'
  companyName?: string
  sector?: string
  nif?: string
  address?: string
}

export type LoginRequest = {
  email?: string
  phone?: string
  password: string
  device?: string
}

export type AuthUser = {
  id: string
  name: string
  tag: string
  email: string
  phone: string
  accountNumber: string
  avatarUrl: string
  balance: number // Solde en gourdes HTG (décimales)
  isDeviceVerified: boolean
  hasPin: boolean
  // Champs UI (hors API) utilisés par les écrans pour l'affichage.
  initials?: string
  avatarColor?: string
  verified?: boolean
}

export type AuthResponse = {
  user: AuthUser
  token: string // JWT d'accès (24 h)
}

export type MfaRequired = {
  mfaRequired: boolean
  requestId: string
  message: string
}

export type SessionOtpRequest = {
  requestId: string
  otpCode: string
}

export type OtpVerifyRequest = {
  email: string
  otpCode: string
}

export type ForgotPasswordRequest = {
  email: string
}

export type ResetPasswordRequest = {
  email: string
  otpCode: string
  newPassword: string
}

// ----------------------------------------------------------------- USER

export type UpdateProfileRequest = {
  name?: string
  phone?: string
  email?: string
  address?: string
  nationality?: string
  timezone?: string
}

export type PinRequest = {
  pin: string // ^[0-9]{4}$
}

export type SecondaryKey = {
  id: string
  type: 'email' | 'phone' | 'tag' | 'random'
  value: string
  verified: boolean
  isPrimary?: boolean // clé principale non supprimable
  createdAt: string
}

export type PrivacySettings = {
  showBalance: boolean
  showTransactionDetails: boolean
  allowTagSearch: boolean
  allowPhoneSearch: boolean
  receivePromotions: boolean
}

export type UserSearchResult = {
  id: string
  name: string
  tag: string
  phone?: string
  email?: string
  avatarUrl?: string
}

export type QrPayload = {
  id: string
  name: string
  tag: string
  amount?: number
  expiry?: string
}

// ----------------------------------------------------------- TRANSACTIONS

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAW'
  | 'TRANSFER'
  | 'CARD_PAYMENT'
  | 'INTERNATIONAL'
  | 'RECHARGE'
  | 'REQUEST'
  | 'SCHEDULED'
  | 'INTERBANK_OUT'

export type TransactionRole = 'PAYER' | 'RECEIVER'
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED'

export type Transaction = {
  id: string
  type: TransactionType
  amount: number // Centimes HTG (signé selon role)
  description?: string
  date: string // date-time ISO
  role: TransactionRole
  counterpartyName?: string
  userId?: string
  accountId?: string
  external_id?: string
  auth_code?: string
  moncashTransactionId?: string
  moncashReference?: string
  payment_order_id?: string
  status: TransactionStatus
  reference?: string
  // Champs UI (hors API) utilisés par les écrans pour l'affichage.
  title?: string
  subtitle?: string
  method?: 'piyes' | 'moncash' | 'bank' | 'qr'
  counterpartyTag?: string
}

export type TransferRequest = {
  amount: number // Centimes HTG
  contactId: string
  description?: string
  pin: string // ^[0-9]{4}$
  schedulerId?: string
}

export type RechargeRequest = {
  phoneNumber: string
  amount: number
  operatorId: string
  accountId: string
  pin: string
}

export type DepositWithdrawRequest = {
  amount: number
  accountId: string
  pin?: string
}

export type RequestPayment = {
  amount: number
  payer?: string
  description?: string
  key?: string
}

export type SchedulePayment = {
  amount: number
  counterparty: string
  dueDate: string // date-time
  title?: string
  type: 'incoming' | 'outgoing'
  frequency?: 'once' | 'weekly' | 'monthly'
}

export type InterBankTransfer = {
  sourceId: string
  destId: string
  amount: number
  note?: string
  pin?: string
}

export type ServicePay = {
  providerTag: string
  amount: number
  description?: string
}

export type GenerateQrRequest = {
  amount?: number
  description?: string
  expiresInMinutes?: number
}

export type GenerateQrResponse = {
  qrData: string // QR encodé JSON (id, name, tag, amount?, expiry?)
}

export type ScanRequest = {
  data: string // Contenu du QR code
  pin?: string
}

export type ScanQrRequest = {
  qrData: string // Contenu du QR code (JSON)
  pin?: string
  amount?: number
}

export type MoncashConfirmRequest = {
  transactionId?: string
  orderId?: string
}

export type Receipt = {
  id: string
  type: string
  amount: number
  description?: string
  date: string
  role?: string
  counterpartyName?: string
  moncashTransactionId?: string
  moncashReference?: string
}

// --------------------------------------------------------------- CONTACTS

export type Contact = {
  id: string
  name: string
  tag: string
  phone?: string
  email?: string
  avatarUrl?: string
  favorite?: boolean
  // Champs UI (hors API) utilisés par les écrans pour l'affichage.
  initials?: string
  avatarColor?: string
  lastSentHTG?: number
}

export type ContactSuggestion = {
  id: string
  name: string
  tag: string
  phone: string
  email?: string
  avatarUrl?: string
  isUser: boolean
}

export type ContactSuggestionsResponse = {
  suggestions: ContactSuggestion[]
}

export type ResolveByPhonesRequest = {
  phones: string[]
}

// ------------------------------------------------------------- FRIENDSHIP

export type FriendshipRequest = {
  id: string
  from: { id: string; name: string; tag: string; avatarUrl?: string }
  to: { id: string; name: string; tag: string; avatarUrl?: string }
  status: 'PENDING' | 'ACCEPTED' | 'CANCELLED'
  createdAt: string
}

export type FriendshipStatusResponse = {
  status: 'none' | 'outgoing' | 'incoming' | 'friends'
}

// -------------------------------------------------------------- SCHEDULER

export type ScheduledPaymentStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'CONFIRMED'
  | 'EXECUTED'
  | 'CANCELLED'

export type ScheduledPayment = {
  id: string
  title?: string
  amount: number // Centimes HTG
  counterparty: string
  dueDate: string
  type: 'incoming' | 'outgoing'
  frequency: 'once' | 'weekly' | 'monthly'
  status: ScheduledPaymentStatus
  token?: string
  reminders: { daysBefore: number[]; channel: 'push' | 'email' | 'sms' }
  qrData?: string
  createdAt: string
}

// --------------------------------------------------------------- SERVICES

export type ServiceProvider = {
  id: string
  name: string
  tag: string
  category: string
  logoColor?: string
}

// ------------------------------------------------------------- PROMOTIONS

export type Promotion = {
  id: string
  title: string
  subtitle: string
  imageUrl?: string
  code?: string
  startsAt: string
  endsAt: string
  active: boolean
}

// ------------------------------------------------------------------ BANKS

export type BankOption = {
  id: string
  name: string
  shortName: string
  logoColor?: string // Champs UI (hors API)
}

export type LinkedAccount = {
  id: string
  kind: 'moncash' | 'bank'
  bankId?: string
  name: string
  shortName: string
  masked: string
  balance?: number // Centimes HTG
  primary: boolean
  status: 'ACTIVE' | 'UNLINKED'
  linkedAt: string
  logoColor?: string // Champs UI (hors API)
}

export type BankLinkRequest = {
  bankId: string
  username: string
  password?: string
  credentials?: Record<string, unknown>
}

// ------------------------------------------------------------ OPEN BANKING

export type ApiKey = {
  id: string
  name: string
  status: 'ACTIVE' | 'REVOKED'
  createdAt: string
  lastUsedAt?: string
}

export type ApiKeyCreated = ApiKey & {
  apiKey: string // La clé brute n'est affichée qu'une fois
}

export type ObpBank = {
  id: string
  short_name: string
  full_name: string
  logo_url?: string
}

export type ObpAccount = {
  id: string
  bank_id: string
  label: string
  number: string
  balance: { currency: string; amount: string }
  owners?: { id: string; name: string }[]
}

export type ObpTransaction = {
  id: string
  bank_id: string
  account_id: string
  amount: { currency: string; amount: string }
  description?: string
  completed: string
  counterparty?: { name: string }
}

// ------------------------------------------------------------------ CARDS

export type VirtualCard = {
  id: string
  kind: 'multi' | 'temp' | 'physical'
  nameOnCard: string
  lastFour: string
  expiry: string // MM/YY
  cvv: string
  frozen: boolean
  colorToken: string // token UI (primary / chart-1..5)
  brand: 'piyes' | 'mastercard'
  createdAt: string
}

// ---------------------------------------------------------- INTERNATIONAL

export type InternationalProvider = {
  id: string
  name: string
  description: string
  badge?: string
  route?: string | null // null → « Bientôt disponible »
}

// ------------------------------------------------------------------- AI

export type ParsedTransaction = {
  type: 'transfer' | 'receive' | 'error'
  amount?: number
  contact?: string
  rephrased: string
}

// ----------------------------------------------------------------- UI / APP
// Types purement « écran » : config appli + notifications du fil d'actualité.
// Ils complètent les types API pour que tous les écrans lisent depuis /data.

export type AppNotification = {
  id: string
  type: 'money-in' | 'money-out' | 'security' | 'info' | 'reminder' | 'promo'
  title: string
  body: string
  amount?: string
  isRead: boolean
  route?: string // écran de destination (ex. 'activity', 'scheduled-payments')
  targetId?: string // bloc à surligner après navigation
  timestamp: string // ISO
  data?: Record<string, unknown>
}

// Alias rétro-compatible (icon → type).
export type NotificationPrefs = {
  push: boolean
  email: boolean
  sms: boolean
  security: boolean
  promotions: boolean
}

export type OnboardingSlide = {
  key: string
  icon: 'bank' | 'stats' | 'speed' | 'security'
  title: string
  subtitle: string
  description: string
}

export type SupportChannel = {
  key: 'chat' | 'call' | 'email'
  label: string
  sub: string
}

export type ApiHealth = {
  status: 'ok' | 'degraded'
  version: string
  uptime: string
}

export type AppConfig = {
  appName: string
  version: string
  defaultLanguage: string
  statusBarTime: string
  todayISO: string
  defaultLoginPassword: string
  mockOtpCode: string // kod OTP demen — tout flux (login/register/forgot)
  quickAmounts: number[] // HTG gourdes
  fallbackContactName: string
  fallbackContactInitials: string
  connectedDevices: number
  connectedDevicesList: {
    id: string
    name: string
    location: string
    lastActive: string
    current: boolean
  }[]
  welcomePreview: {
    balance: number // HTG gourdes
    receive: number
    send: number
    badge: number
  }
  securityDefaults: {
    faceId: boolean
    fingerprint: boolean
    confirmSend: boolean
  }
  onboardingSlides: OnboardingSlide[]
  supportChannels: SupportChannel[]
  supportAvailability: string
  apiHealth: ApiHealth
  debugIdMap: Record<string, string> // décryptage d'ID (écran Advanced)
  feeRules: {
    transferPercent: number // transfert P2P (0 = zéro frais)
    transferFixed: number // HTG
    interbankOutPercent: number // virement sortant interbancaire
    internationalPercent: number // virement international
    withdrawFee: number // retrait cash agence/ATM (fixe, HTG)
  }
  /** Taux d'échec simulés — source unique pour tester les chemins d'erreur. */
  mockFailureRates: {
    transfer: number
    interbank: number
    international: number
    recharge: number
  }
}
