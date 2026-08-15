// components\piyes\app.tsx

"use client";

import { useCallback, useMemo, useState } from "react";
import {
  NavContext,
  type NavPayload,
  type ScreenName,
  type Tab,
  isMainTab,
} from "./navigation";
import { PhoneFrame } from "./phone-frame";

import { WelcomeScreen } from "./screens/welcome";
import { LoginScreen } from "./screens/login";
import { RegisterScreen } from "./screens/register";
import { OtpScreen } from "./screens/otp";
import { PinSetupScreen } from "./screens/pin-setup";
import { HomeScreen } from "./screens/home";
import { ActivityScreen } from "./screens/activity";
import { WalletScreen } from "./screens/wallet";
import { ProfileScreen } from "./screens/profile";
import { SendScreen } from "./screens/send";
import { SendAmountScreen } from "./screens/send-amount";
import { SendSuccessScreen } from "./screens/send-success";
import { ReceiveScreen } from "./screens/receive";
import { ScanScreen } from "./screens/scan";
import { TransactionScreen } from "./screens/transaction";
import { NotificationsScreen } from "./screens/notifications";
import { DepositScreen } from "./screens/deposit";
import { AddBankScreen } from "./screens/add-bank";
import { SecurityScreen } from "./screens/security";

const SCREENS: Record<ScreenName, React.ComponentType> = {
  welcome: WelcomeScreen,
  login: LoginScreen,
  register: RegisterScreen,
  otp: OtpScreen,
  "pin-setup": PinSetupScreen,
  home: HomeScreen,
  activity: ActivityScreen,
  wallet: WalletScreen,
  profile: ProfileScreen,
  send: SendScreen,
  "send-amount": SendAmountScreen,
  "send-success": SendSuccessScreen,
  receive: ReceiveScreen,
  scan: ScanScreen,
  transaction: TransactionScreen,
  notifications: NotificationsScreen,
  deposit: DepositScreen,
  "add-bank": AddBankScreen,
  security: SecurityScreen,
};

type StackEntry = { screen: ScreenName; payload: NavPayload; key: number };

export function PiyesApp() {
  const [stack, setStack] = useState<StackEntry[]>([
    { screen: "welcome", payload: {}, key: 0 },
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
      setStack([{ screen: tab, payload: {}, key: keyRef.n++ }]);
    },
    [keyRef],
  );

  const current = stack[stack.length - 1];
  const Screen = SCREENS[current.screen];
  const nav = useMemo(
    () => ({ push, replace, reset, back, goTab, payload: current.payload }),
    [push, replace, reset, back, goTab, current.payload],
  );

  return (
    <NavContext.Provider value={nav}>
      <PhoneFrame>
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
      </PhoneFrame>
    </NavContext.Provider>
  );
}

// Keep isMainTab referenced so it stays in the module graph for future tab logic.
void isMainTab;
