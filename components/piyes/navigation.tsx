// components\piyes\navigation.tsx

'use client'

import { createContext, useContext } from 'react'
import type { Contact } from '@/lib/types'

export type ScreenName =
  | 'onboarding'
  | 'welcome'
  | 'login'
  | 'register'
  | 'otp'
  | 'pin-setup'
  | 'forgot-password'
  | 'home'
  | 'activity'
  | 'wallet'
  | 'profile'
  | 'send'
  | 'send-amount'
  | 'send-success'
  | 'my-qr-code'
  | 'scan'
  | 'transaction'
  | 'notifications'
  | 'deposit'
  | 'deposit-amount'
  | 'add-bank'
  | 'security'
  | 'privacy-settings'
  | 'identity-verification'
  | 'help-center'
  | 'support'
  | 'feedback'
  | 'services-market'
  | 'mobile-recharge'
  | 'request-payment'
  | 'interbank-transfer'
  | 'international-transfer'
  | 'international-providers'
  | 'scheduled-payments'
  | 'scheduler-create'
  | 'scheduler-detail'
  | 'promotions'
  | 'verification'
  | 'plans'
  | 'keys-management'
  | 'financial-tools'
  | 'cards-hub'
  | 'open-banking'
  | 'advanced'
  | 'bank-history'
  | 'withdraw'
  | 'receipt'
  | 'report'
  | 'contacts'
  | 'contact-detail'
  | 'transfer-interactions'
  | 'notifications-settings'
  | 'legal'
  | 'settings'
  | 'profile-info'
  | 'my-qr-code'

export type NavPayload = {
  contact?: Contact
  transactionId?: string
  amount?: number
  note?: string
  method?: 'moncash' | 'bank'
  providerId?: string
  title?: string
  accountId?: string
  legalType?: 'about' | 'terms' | 'privacy'
  scheduledPaymentId?: string
  // RÃ©sultat d'opÃ©ration (OperationResult v0)
  outcome?: 'success' | 'failed'
  reason?: string
  txId?: string
  authCode?: string
  payerName?: string
  /** Ton visuel de l'écran de résultat (défaut : success→success, failed→destructive) */
  tone?: 'primary' | 'success'
  /** Titre au-dessus du montant (« Depo siksè! », « Retrè konfime »…) */
  resultTitle?: string
  /** Référence affichée si pas d'authCode */
  reference?: string
  // OTP (canal + destination affichÃ©s Ã  l'Ã©cran de vÃ©rification)
  channel?: 'sms' | 'email'
  destination?: string
  // Deep-highlight d'une transaction dans Aktivite
  highlightTxId?: string
  // ── Deep-links génériques (port v0 URL params) ──
  /** Surligner l'élément portant data-highlight-id="<id>" à l'arrivée */
  highlightId?: string
  /** Écran d'origine — pour un retour contextuel (scheduler → send → scheduler) */
  sourceScreen?: ScreenName
  /** Montant verrouillé (QR pay, lien, rappel) — non éditable */
  lockedAmount?: boolean
  /** Expiration ISO (QR code expiré…) */
  expiry?: string
  /** Mode d'un flux réutilisé (interbank deposit/withdraw…) */
  mode?: 'deposit' | 'withdraw' | 'pay'
  /** Préselection d'un compte lié (deep-link v0 ?bank=) */
  bankId?: string
}

export type Tab = 'home' | 'activity' | 'wallet' | 'settings'

type NavContextValue = {
  push: (screen: ScreenName, payload?: NavPayload) => void
  replace: (screen: ScreenName, payload?: NavPayload) => void
  reset: (screen: ScreenName, payload?: NavPayload) => void
  back: () => void
  goTab: (tab: Tab) => void
  payload: NavPayload
}

export const NavContext = createContext<NavContextValue | null>(null)

export function useNav() {
  const ctx = useContext(NavContext)
  if (!ctx) throw new Error('useNav must be used within NavContext')
  return ctx
}

export const MAIN_TABS: ScreenName[] = ['home', 'activity', 'wallet', 'settings', 'profile']

export function isMainTab(screen: ScreenName): screen is Tab {
  return (MAIN_TABS as string[]).includes(screen)
}
