// components\piyes\screens\welcome.tsx

"use client";

import { ShieldCheck, Zap, Users } from "lucide-react";
import { StatusBar } from "../status-bar";
import { Logo } from "../logo";
import { PrimaryButton } from "../primary-button";
import { useNav } from "../navigation";
import { formatShortHTG } from "@/lib/format";
import { appConfig } from "@/lib/data/config";

export function WelcomeScreen() {
  const { push } = useNav();
  const { welcomePreview } = appConfig;

  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <StatusBar dark />

      <div className="flex flex-1 flex-col px-6 pt-6">
        <Logo className="[&_span]:text-primary-foreground" />

        {/* Floating balance preview — instantly communicates what the app does */}
        <div className="relative mt-10 flex flex-1 items-center justify-center">
          <div className="animate-rise w-full max-w-75 rounded-3xl bg-card p-6 text-card-foreground shadow-2xl">
            <p className="text-sm font-medium text-muted-foreground">
              Balans ou
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums">
              {formatShortHTG(welcomePreview.balance)}
            </p>
            <div className="mt-5 flex gap-3">
              <div className="flex-1 rounded-2xl bg-success/12 px-3 py-3 text-center">
                <p className="text-xs font-medium text-success">Resevwa</p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  +{welcomePreview.receive.toLocaleString("fr-FR")}
                </p>
              </div>
              <div className="flex-1 rounded-2xl bg-primary/10 px-3 py-3 text-center">
                <p className="text-xs font-medium text-primary">Voye</p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  {welcomePreview.send.toLocaleString("fr-FR")}
                </p>
              </div>
            </div>
          </div>
          <span className="animate-pop absolute -right-1 top-6 rounded-2xl bg-accent px-3 py-2 text-sm font-bold text-accent-foreground shadow-lg">
            +{welcomePreview.badge.toLocaleString("fr-FR")} HTG
          </span>
        </div>

        <div className="mt-6">
          <h1 className="text-balance text-3xl font-extrabold leading-tight">
            Lajan ou, senp e an sekirite.
          </h1>
          <p className="mt-2 text-pretty text-base text-primary-foreground/80">
            Voye, resevwa e peye an goud — ak MonCash oswa bank ou. Fasil pou
            tout moun.
          </p>
        </div>

        <div className="mt-6 flex justify-between gap-2 text-center text-xs font-medium text-primary-foreground/85">
          <Feature icon={Zap} label="Rapid" />
          <Feature icon={ShieldCheck} label="An sekirite" />
          <Feature icon={Users} label="Pou tout moun" />
        </div>
      </div>

      <div className="space-y-3 px-6 pb-10 pt-6">
        <PrimaryButton
          onClick={() => push("register")}
          className="bg-card text-primary hover:bg-card"
        >
          Kreye yon kont
        </PrimaryButton>
        <PrimaryButton
          variant="ghost"
          onClick={() => push("login")}
          className="text-primary-foreground hover:bg-white/10"
        >
          Mwen gen yon kont deja
        </PrimaryButton>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, label }: { icon: typeof Zap; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1.5">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-white/12">
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      {label}
    </div>
  );
}
