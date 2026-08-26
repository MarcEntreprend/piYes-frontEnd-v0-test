// components\piyes\app.tsx

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import {
  NavContext,
  MAIN_TABS,
  type NavPayload,
  type ScreenName,
  type Tab,
} from "./navigation";
import { PhoneFrame } from "./phone-frame";
import { Splash } from "./splash";
import { ToastProvider, useToast } from "./toast";
import { PinOverlay } from "./pin-overlay";
import { TabBar } from "./tab-bar";
import { ErrorBoundary } from "./error-boundary";
import { initAppearance } from "@/lib/appearance";
import { startSyncService } from "@/lib/sync";

import { WelcomeScreen } from "./screens/welcome";
import { LoginScreen } from "./screens/login";
import { RegisterScreen } from "./screens/register";
import { OtpScreen } from "./screens/otp";
import { PinSetupScreen } from "./screens/pin-setup";
import { ForgotPasswordScreen } from "./screens/forgot-password";
import { HomeScreen } from "./screens/home";
import { ActivityScreen } from "./screens/activity";
import { WalletScreen } from "./screens/wallet";
import { ProfileScreen } from "./screens/profile";
import { MyQRCodeScreen } from "./screens/my-qr-code";
import { SendScreen } from "./screens/send";
import { SendAmountScreen } from "./screens/send-amount";
import { SendSuccessScreen } from "./screens/send-success";
import { ScanScreen } from "./screens/scan";
import { TransactionScreen } from "./screens/transaction";
import { NotificationsScreen } from "./screens/notifications";
import { DepositScreen } from "./screens/deposit";
import { DepositAmountScreen } from "./screens/deposit-amount";
import { AddBankScreen } from "./screens/add-bank";
import { SecurityScreen } from "./screens/security";
import { PrivacySettingsScreen } from "./screens/privacy-settings";
import { IdentityVerificationScreen } from "./screens/identity-verification";
import { HelpCenterScreen } from "./screens/help-center";
import { SupportScreen } from "./screens/support";
import { FeedbackScreen } from "./screens/feedback";
import { ServicesMarketScreen } from "./screens/services";
import { MobileRechargeScreen } from "./screens/mobile-recharge";
import { RequestPaymentScreen } from "./screens/request-payment";
import { InterbankTransferScreen } from "./screens/interbank-transfer";
import { InternationalTransferScreen } from "./screens/international-transfer";
import { InternationalProvidersScreen } from "./screens/international-providers";
import { ScheduledPaymentsScreen } from "./screens/scheduled-payments";
import { SchedulerCreateScreen } from "./screens/scheduler-create";
import { SchedulerDetailScreen } from "./screens/scheduler-detail";
import { PromotionsScreen } from "./screens/promotions";
import { PlansScreen } from "./screens/plans";
import { VerificationScreen } from "./screens/verification";
import { KeysManagementScreen } from "./screens/keys-management";
import { FinancialToolsScreen } from "./screens/financial-tools";
import { CardsHubScreen } from "./screens/cards-hub";
import { OpenBankingScreen } from "./screens/open-banking";
import { AdvancedScreen } from "./screens/advanced";
import { BankHistoryScreen } from "./screens/bank-history";
import { WithdrawScreen } from "./screens/withdraw";
import { ReceiptScreen } from "./screens/receipt";
import { ReportScreen } from "./screens/report";
import { ContactsScreen } from "./screens/contacts";
import { ContactDetailScreen } from "./screens/contact-detail";
import { TransferInteractionsScreen } from "./screens/transfer-interactions";
import { NotificationsSettingsScreen } from "./screens/notifications-settings";
import { LegalScreen } from "./screens/legal";
import { SettingsScreen } from "./screens/settings";
import { ProfileInfoScreen } from "./screens/profile-info";
import { OnboardingScreen } from "./screens/onboarding";

const SCREENS: Record<ScreenName, React.ComponentType> = {
  onboarding: OnboardingScreen,
  welcome: WelcomeScreen,
  login: LoginScreen,
  register: RegisterScreen,
  otp: OtpScreen,
  "pin-setup": PinSetupScreen,
  "forgot-password": ForgotPasswordScreen,
  home: HomeScreen,
  activity: ActivityScreen,
  wallet: WalletScreen,
  profile: ProfileScreen,
  send: SendScreen,
  "send-amount": SendAmountScreen,
  "send-success": SendSuccessScreen,
  scan: ScanScreen,
  transaction: TransactionScreen,
  notifications: NotificationsScreen,
  deposit: DepositScreen,
  "deposit-amount": DepositAmountScreen,
  "add-bank": AddBankScreen,
  security: SecurityScreen,
  "privacy-settings": PrivacySettingsScreen,
  "identity-verification": IdentityVerificationScreen,
  "help-center": HelpCenterScreen,
  support: SupportScreen,
  feedback: FeedbackScreen,
  "services-market": ServicesMarketScreen,
  "mobile-recharge": MobileRechargeScreen,
  "request-payment": RequestPaymentScreen,
  "interbank-transfer": InterbankTransferScreen,
  "international-transfer": InternationalTransferScreen,
  "international-providers": InternationalProvidersScreen,
  "scheduled-payments": ScheduledPaymentsScreen,
  "scheduler-create": SchedulerCreateScreen,
  "scheduler-detail": SchedulerDetailScreen,
  promotions: PromotionsScreen,
  plans: PlansScreen,
  verification: VerificationScreen,
  "keys-management": KeysManagementScreen,
  "financial-tools": FinancialToolsScreen,
  "cards-hub": CardsHubScreen,
  "open-banking": OpenBankingScreen,
  advanced: AdvancedScreen,
  "bank-history": BankHistoryScreen,
  withdraw: WithdrawScreen,
  receipt: ReceiptScreen,
  report: ReportScreen,
  contacts: ContactsScreen,
  "contact-detail": ContactDetailScreen,
  "transfer-interactions": TransferInteractionsScreen,
  "notifications-settings": NotificationsSettingsScreen,
  legal: LegalScreen,
  settings: SettingsScreen,
  "profile-info": ProfileInfoScreen,
  "my-qr-code": MyQRCodeScreen,
};

type StackEntry = { screen: ScreenName; payload: NavPayload; key: number };

const INACTIVITY_LOCK_MS = 5 * 60 * 1000;

export function PiyesApp() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <PiyesShell />
      </ToastProvider>
    </ErrorBoundary>
  );
}

function PiyesShell() {
  const { showToast } = useToast();

  const [stack, setStack] = useState<StackEntry[]>([
    // Onboarding jouÃ© yon sÃ¨l fwa â€” apre sa, dirÃ¨kteman welcome.
    (() => {
      try {
        return localStorage.getItem("piyes-onboarding-seen") === "1"
          ? { screen: "welcome" as ScreenName, payload: {}, key: 0 }
          : { screen: "onboarding" as ScreenName, payload: {}, key: 0 };
      } catch {
        return { screen: "onboarding" as ScreenName, payload: {}, key: 0 };
      }
    })(),
  ]);
  const [anim, setAnim] = useState<"in" | "back">("in");
  const keyRef = useMemo(() => ({ n: 1 }), []);

  const push = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim("in");
      setStack((s) => [...s, { screen, payload, key: keyRef.n++ }]);
    },
    [keyRef],
  );

  const replace = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim("in");
      setStack((s) => [
        ...s.slice(0, -1),
        { screen, payload, key: keyRef.n++ },
      ]);
    },
    [keyRef],
  );

  const reset = useCallback(
    (screen: ScreenName, payload: NavPayload = {}) => {
      setAnim("in");
      setStack([{ screen, payload, key: keyRef.n++ }]);
    },
    [keyRef],
  );

  const back = useCallback(() => {
    setAnim("back");
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);

  const goTab = useCallback(
    (tab: Tab) => {
      setAnim("in");
      setStack((s) => {
        const last = s[s.length - 1];
        // Si l'onglet est déjà le dernier, on ne fait rien
        if (last?.screen === tab) return s;
        // Sinon on l'ajoute
        return [...s, { screen: tab, payload: {}, key: keyRef.n++ }];
      });
    },
    [keyRef],
  );

  const current = stack[stack.length - 1];
  const Screen = SCREENS[current.screen];
  const nav = useMemo(
    () => ({ push, replace, reset, back, goTab, payload: current.payload }),
    [push, replace, reset, back, goTab, current.payload],
  );

  // ------------------------------------------------------------- Splash
  const [showSplash, setShowSplash] = useState(true);

  // ThÃ¨me + taille de police persistÃ©s (avant premier rendu utile).
  useEffect(() => {
    initAppearance();
    startSyncService();
  }, []);

  // Deep-link externe â€” piyes.ht/pay?to=&amount= Â· /schedule?token=
  // (v0 PayRedirect) : lu au dÃ©marrage, routÃ© aprÃ¨s le splash.
  const pendingDeepLink = useRef<
    | { kind: "pay"; to: string; amount?: string }
    | { kind: "schedule"; token: string }
    | null
  >(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const token = q.get("token");
    const to = q.get("to") ?? q.get("recipient");
    if (token) {
      pendingDeepLink.current = { kind: "schedule", token };
      return;
    }
    if (to) {
      pendingDeepLink.current = {
        kind: "pay",
        to,
        amount: q.get("amount") ?? undefined,
      };
    }
  }, []);

  const finishSplash = useCallback(() => {
    setShowSplash(false);
    const link = pendingDeepLink.current;
    pendingDeepLink.current = null;
    if (!link) return;
    if (link.kind === "schedule") {
      push("scheduled-payments");
    } else {
      const label = link.to.replace(/^@/, "");
      push("send-amount", {
        amount: link.amount ? Number(link.amount) : undefined,
        contact: {
          id: `link_${label}`,
          name: label,
          tag: link.to.startsWith("@") ? link.to : `@${label}`,
          phone: "",
          initials: label.slice(0, 2).toUpperCase(),
          avatarColor: "primary",
          favorite: false,
        },
      });
    }
  }, [push]);

  // ------------------------------------------------------ Network bars
  const [online, setOnline] = useState(true);
  const [backOnlineBar, setBackOnlineBar] = useState(false);
  const wasOfflineRef = useRef(false);
  const backOnlineTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setBackOnlineBar(true);
        showToast("Koneksyon retabli!", "success");
        if (backOnlineTimerRef.current) clearTimeout(backOnlineTimerRef.current)
        backOnlineTimerRef.current = window.setTimeout(() => setBackOnlineBar(false), 3000);
      }
    };
    const handleOffline = () => {
      wasOfflineRef.current = true;
      setOnline(false);
      showToast("Pa gen entÃ¨nÃ¨t â€” tcheke koneksyon ou", "error");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (backOnlineTimerRef.current) clearTimeout(backOnlineTimerRef.current)
    };
  }, [showToast]);

  // --------------------------------------------- Inactivity auto-lock
  const [locked, setLocked] = useState(false);
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    const bump = () => {
      lastActivityRef.current = Date.now();
    };
    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "keydown",
      "touchstart",
      "scroll",
    ];
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));

    const i = setInterval(() => {
      if (
        !showSplash &&
        Date.now() - lastActivityRef.current > INACTIVITY_LOCK_MS
      ) {
        setLocked(true);
        lastActivityRef.current = Date.now();
      }
    }, 10_000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      clearInterval(i);
    };
  }, [showSplash]);

  const unlock = useCallback(() => {
    setLocked(false);
    lastActivityRef.current = Date.now();
  }, []);

  // --------------------------------------------- Navigation bloquée pendant le lock
  // Quand l'app est verrouillée, push/back/goTab sont des no-ops et
  // le retour navigateur (popstate) est re-poussé pour empêcher la fuite.
  const lockedNav = useMemo(
    () =>
      locked
        ? {
            ...nav,
            push: () => {},
            replace: () => {},
            back: () => {},
            goTab: () => {},
          }
        : nav,
    [nav, locked],
  );

  useEffect(() => {
    if (!locked) return;
    const blockBack = () =>
      window.history.pushState(null, "", window.location.href);
    window.history.pushState(null, "", window.location.href); // ancre initiale
    window.addEventListener("popstate", blockBack);
    return () => window.removeEventListener("popstate", blockBack);
  }, [locked]);

  return (
    <NavContext.Provider value={lockedNav}>
      <PhoneFrame>
        <div className="relative flex h-full flex-col overflow-hidden">
          {/* --- Persistent network status bars --- */}
          {!online ? (
            <div className="z-70 flex w-full shrink-0 animate-rise items-center justify-center gap-2 bg-destructive py-1.5 text-white">
              <WifiOff className="size-3.5 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Pa gen entÃ¨nÃ¨t
              </span>
            </div>
          ) : null}
          {backOnlineBar ? (
            <div className="z-70 flex w-full shrink-0 items-center justify-center gap-2 bg-success py-1.5 text-success-foreground">
              <Wifi className="size-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Tounen sou liy
              </span>
            </div>
          ) : null}

          {/* --- Active screen --- */}
          <div className="relative min-h-0 flex-1">
            {showSplash ? (
              <Splash onComplete={finishSplash} />
            ) : (
              <div
                key={current.key}
                className={
                  anim === "back"
                    ? "h-full animate-[piyes-slide-back_0.28s_cubic-bezier(0.22,1,0.36,1)_both]"
                    : "h-full animate-[piyes-slide-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]"
                }
              >
                <Screen />
              </div>
            )}
          </div>

          {/* --- Bottom nav — en dehors de l'animation de transition --- */}
          {!showSplash && !locked && MAIN_TABS.includes(current.screen) ? (
            <TabBar
              active={
                current.screen === "profile"
                  ? "settings"
                  : (current.screen as Tab)
              }
            />
          ) : null}

          {/* --- Inactivity lock --- */}
          {locked ? (
            <PinOverlay
              mode="unlock"
              reason="Verrouillage auto — inactivité 5 min"
              onSuccess={unlock}
              /* Bliye PIN : flux interne PinOverlay (OTP renvoyable → nouveau
                 PIN) — le nouveau PIN déverrouille directement. */
            />
          ) : null}
        </div>
      </PhoneFrame>
    </NavContext.Provider>
  );
}
