'use client'

import { useCallback, useMemo, useState } from 'react'
import {
  NavContext,
  type NavPayload,
  type ScreenName,
  type Tab,
  isMainTab,
} from './navigation'
import { PhoneFrame } from './phone-frame'

import { WelcomeScreen } from './screens/welcome'
import { LoginScreen } from './screens/login'
import { RegisterScreen } from './screens/register'
import { OtpScreen } from './screens/otp'
import { PinSetupScreen } from './screens/pin-setup'
import { ForgotPasswordScreen } from './screens/forgot-password'
import { HomeScreen } from './screens/home'
import { ActivityScreen } from './screens/activity'
import { WalletScreen } from './screens/wallet'
import { ProfileScreen } from './screens/profile'
import { SendScreen } from './screens/send'
import { SendAmountScreen } from './screens/send-amount'
import { SendSuccessScreen } from './screens/send-success'
import { ReceiveScreen } from './screens/receive'
import { ScanScreen } from './screens/scan'
import { TransactionScreen } from './screens/transaction'
import { NotificationsScreen } from './screens/notifications'
import { DepositScreen } from './screens/deposit'
import { AddBankScreen } from './screens/add-bank'
import { SecurityScreen } from './screens/security'
import { PrivacySettingsScreen } from './screens/privacy-settings'
import { IdentityVerificationScreen } from './screens/identity-verification'
import { HelpCenterScreen } from './screens/help-center'
import { ServicesMarketScreen } from './screens/services-market'
import { MobileRechargeScreen } from './screens/mobile-recharge'
import { RequestPaymentScreen } from './screens/request-payment'
import { InterbankTransferScreen } from './screens/interbank-transfer'
import { InternationalTransferScreen } from './screens/international-transfer'
import { ScheduledPaymentsScreen } from './screens/scheduled-payments'
import { SchedulerCreateScreen } from './screens/scheduler-create'
import { PromotionsScreen } from './screens/promotions'
import { KeysManagementScreen } from './screens/keys-management'
import { BankHistoryScreen } from './screens/bank-history'
import { WithdrawScreen } from './screens/withdraw'
import { ReceiptScreen } from './screens/receipt'
import { ReportScreen } from './screens/report'
import { ContactsScreen } from './screens/contacts'
import { ContactDetailScreen } from './screens/contact-detail'
import { TransferInteractionsScreen } from './screens/transfer-interactions'
import { NotificationsSettingsScreen } from './screens/notifications-settings'
import { LegalScreen } from './screens/legal'
import { SettingsScreen } from './screens/settings'
import { ProfileInfoScreen } from './screens/profile-info'
import { OnboardingScreen } from './screens/onboarding'
import { FinancialToolsScreen } from './screens/financial-tools'
import { CardsHubScreen } from './screens/cards-hub'
import { InternationalProvidersScreen } from './screens/international-providers'
import { KeysSettingsScreen } from './screens/keys-settings'
import { AdvancedScreen } from './screens/advanced'
import { SupportScreen } from './screens/support'
import { FeedbackScreen } from './screens/feedback'
import { OpenBankingScreen } from './screens/open-banking'
import { SchedulerDetailScreen } from './screens/scheduler-detail'
import { DepositAmountScreen } from './screens/deposit-amount'

const SCREENS: Record<ScreenName, React.ComponentType> = {
  onboarding: OnboardingScreen,
  welcome: WelcomeScreen,
  login: LoginScreen,
  register: RegisterScreen,
  otp: OtpScreen,
  'pin-setup': PinSetupScreen,
  'forgot-password': ForgotPasswordScreen,
  home: HomeScreen,
  activity: ActivityScreen,
  wallet: WalletScreen,
  profile: ProfileScreen,
  send: SendScreen,
  'send-amount': SendAmountScreen,
  'send-success': SendSuccessScreen,
  receive: ReceiveScreen,
  scan: ScanScreen,
  transaction: TransactionScreen,
  notifications: NotificationsScreen,
  deposit: DepositScreen,
  'deposit-amount': DepositAmountScreen,
  'add-bank': AddBankScreen,
  security: SecurityScreen,
  'privacy-settings': PrivacySettingsScreen,
  'identity-verification': IdentityVerificationScreen,
  'help-center': HelpCenterScreen,
  support: SupportScreen,
  feedback: FeedbackScreen,
  'services-market': ServicesMarketScreen,
  'mobile-recharge': MobileRechargeScreen,
  'request-payment': RequestPaymentScreen,
  'interbank-transfer': InterbankTransferScreen,
  'international-transfer': InternationalTransferScreen,
  'international-providers': InternationalProvidersScreen,
  'scheduled-payments': ScheduledPaymentsScreen,
  'scheduler-create': SchedulerCreateScreen,
  'scheduler-detail': SchedulerDetailScreen,
  promotions: PromotionsScreen,
  'keys-management': KeysManagementScreen,
  'keys-settings': KeysSettingsScreen,
  'financial-tools': FinancialToolsScreen,
  'cards-hub': CardsHubScreen,
  'open-banking': OpenBankingScreen,
  advanced: AdvancedScreen,
  'bank-history': BankHistoryScreen,
  withdraw: WithdrawScreen,
  receipt: ReceiptScreen,
  report: ReportScreen,
  contacts: ContactsScreen,
  'contact-detail': ContactDetailScreen,
  'transfer-interactions': TransferInteractionsScreen,
  'notifications-settings': NotificationsSettingsScreen,
  legal: LegalScreen,
  settings: SettingsScreen,
  'profile-info': ProfileInfoScreen,
}

type StackEntry = { screen: ScreenName; payload: NavPayload; key: number }

export function PiyesApp() {
  const [stack, setStack] = useState<StackEntry[]>([
    { screen: 'onboarding', payload: {}, key: 0 },
  ])
  const [anim, setAnim] = useState<'in' | 'back'>('in')
  const keyRef = useMemo(() => ({ n: 1 }), [])

  const push = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim('in')
      setStack((s) => [...s, { screen, payload, key: keyRef.n++ }])
    },
    [keyRef],
  )

  const replace = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim('in')
      setStack((s) => [...s.slice(0, -1), { screen, payload, key: keyRef.n++ }])
    },
    [keyRef],
  )

  const reset = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim('in')
      setStack([{ screen, payload, key: keyRef.n++ }])
    },
    [keyRef],
  )

  const back = useCallback(() => {
    setAnim('back')
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])

  const goTab = useCallback(
    (tab: Tab) => {
      setAnim('in')
      setStack([{ screen: tab, payload: {}, key: keyRef.n++ }])
    },
    [keyRef],
  )

  const current = stack[stack.length - 1]
  const Screen = SCREENS[current.screen]
  const nav = useMemo(
    () => ({ push, replace, reset, back, goTab, payload: current.payload }),
    [push, replace, reset, back, goTab, current.payload],
  )

  return (
    <NavContext.Provider value={nav}>
      <PhoneFrame>
        <div
          key={current.key}
          className={
            anim === 'back'
              ? 'h-full animate-[piyes-slide-back_0.28s_cubic-bezier(0.22,1,0.36,1)_both]'
              : 'h-full animate-[piyes-slide-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]'
          }
        >
          <Screen />
        </div>
      </PhoneFrame>
    </NavContext.Provider>
  )
}

// Keep isMainTab referenced so it stays in the module graph for future tab logic.
void isMainTab
