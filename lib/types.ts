// Shared domain types for piYès.
// These mirror the shape you'll later store in Supabase tables.

export type User = {
  id: string
  fullName: string
  tag: string // unique @tag used to receive money (like a PIX key)
  phone: string
  email: string
  avatarColor: string // token key used for the avatar gradient
  initials: string
  verified: boolean
  balanceHTG: number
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
}

export type Contact = {
  id: string
  name: string
  tag: string
  phone: string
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

export type AppNotification = {
  id: string
  icon: 'money-in' | 'money-out' | 'security' | 'info'
  title: string
  body: string
  timeLabel: string
  unread: boolean
}
