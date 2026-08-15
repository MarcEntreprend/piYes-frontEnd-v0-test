// components\piyes\navigation.tsx

"use client";

import { createContext, useContext } from "react";
import type { Contact } from "@/lib/types";

export type ScreenName =
  | "welcome"
  | "login"
  | "register"
  | "otp"
  | "pin-setup"
  | "home"
  | "activity"
  | "wallet"
  | "profile"
  | "send"
  | "send-amount"
  | "send-success"
  | "receive"
  | "scan"
  | "transaction"
  | "notifications"
  | "deposit"
  | "add-bank"
  | "security";

export type NavPayload = {
  contact?: Contact;
  transactionId?: string;
  amount?: number;
  note?: string;
  method?: "moncash" | "bank";
};

export type Tab = "home" | "activity" | "wallet" | "profile";

type NavContextValue = {
  push: (screen: ScreenName, payload?: NavPayload) => void;
  replace: (screen: ScreenName, payload?: NavPayload) => void;
  reset: (screen: ScreenName, payload?: NavPayload) => void;
  back: () => void;
  goTab: (tab: Tab) => void;
  payload: NavPayload;
};

export const NavContext = createContext<NavContextValue | null>(null);

export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav must be used within NavContext");
  return ctx;
}

export const MAIN_TABS: ScreenName[] = [
  "home",
  "activity",
  "wallet",
  "profile",
];

export function isMainTab(screen: ScreenName): screen is Tab {
  return (MAIN_TABS as string[]).includes(screen);
}
