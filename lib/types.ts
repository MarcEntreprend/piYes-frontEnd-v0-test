// Shared types for piYès.
// View-model types for the screens (UI shapes), backed exclusively by the mock
// data in `/data` via the `lib/data/*` adapters — no hardcoded values.
//
// The API-domain types mirroring the OpenAPI spec come from `/data` and are
// re-exported here for convenience.

export type {
  ApiError,
  AuthUser,
  AuthResponse,
  MfaRequired,
  SignupRequest,
  LoginRequest,
  SessionOtpRequest,
  OtpVerifyRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  PinRequest,
  SecondaryKey,
  PrivacySettings,
  UserSearchResult,
  QrPayload,
  TransactionRole,
  TransferRequest,
  RechargeRequest,
  DepositWithdrawRequest,
  RequestPayment,
  SchedulePayment,
  InterBankTransfer,
  ServicePay,
  GenerateQrRequest,
  GenerateQrResponse,
  ScanRequest,
  ScanQrRequest,
  MoncashConfirmRequest,
  Receipt,
  ContactSuggestion,
  ContactSuggestionsResponse,
  ResolveByPhonesRequest,
  FriendshipRequest,
  FriendshipStatusResponse,
  ScheduledPaymentStatus,
  ScheduledPayment,
  ServiceProvider,
  Promotion,
  BankLinkRequest,
  ApiKey,
  ApiKeyCreated,
  ObpBank,
  ObpAccount,
  ObpTransaction,
  VirtualCard,
  InternationalProvider,
  OnboardingSlide,
  SupportChannel,
  ApiHealth,
  ParsedTransaction,
  AppConfig,
} from '@/data'

// ----------------------------------------------------------- View model types

export type User = {
  id: string
  fullName: string
  tag: string // unique @tag used to receive money (like a PIX key)
  phone: string
  email: string
  avatarUrl?: string
  avatarColor: string // token key used for the avatar gradient
  initials: string
  verified: boolean
  accountNumber?: string
  balanceHTG: number
  pinHash?: string // hash du PIN (null = pas encore créé)
  // Champs profil éditables (POST /user/profile)
  address?: string
  nationality?: string
  dob?: string
  nif?: string
}

export type TransactionType = 'send' | 'receive' | 'deposit' | 'withdraw' | 'payment'
export type TransactionStatus = 'completed' | 'pending' | 'failed'

export type Transaction = {
  id: string
  type: TransactionType
  status: TransactionStatus
  amountHTG: number // positive number; sign is derived from `type`
  title: string
  subtitle: string
  counterpartyTag?: string
  method: 'piyes' | 'moncash' | 'bank' | 'qr'
  note?: string
  dateISO: string
  reference: string
  intl?: boolean // virement international (filtre History)
  accountId?: string // compte lié concerné (BankHistory)
  // Miroir BDD : Transaction.balance_before / balance_after (resi enrichi)
  balanceBefore?: number
  balanceAfter?: number
}

export type Contact = {
  id: string
  name: string
  tag: string
  phone: string
  avatarUrl?: string
  initials: string
  avatarColor: string
  favorite: boolean
  lastSentHTG?: number
}

export type LinkedAccount = {
  id: string
  kind: 'moncash' | 'bank'
  name: string
  shortName: string
  masked: string // masked account/phone number
  balanceHTG?: number
  primary: boolean
  logoColor: string
}

export type BankOption = {
  id: string
  name: string
  shortName: string
  logoColor: string
}

export type { AppNotification, NotificationPrefs } from '@/data'

export type ScheduledPaymentView = {
  id: string
  title: string
  amountHTG: number
  counterparty: string
  dueDate: string
  type: 'incoming' | 'outgoing'
  frequency: 'once' | 'weekly' | 'monthly'
  status: 'DRAFT' | 'PENDING' | 'CONFIRMED' | 'EXECUTED' | 'CANCELLED'
  reminders: { daysBefore: number[]; channel: 'push' | 'email' | 'sms' }
}
