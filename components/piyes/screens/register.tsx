// components\piyes\screens\register.tsx

"use client";

import { useState } from "react";
import { User, Phone, AtSign, Check } from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Field } from "../field";
import { PrimaryButton } from "../primary-button";
import { useNav } from "../navigation";

export function RegisterScreen() {
  const { push, replace } = useNav();
  const [agree, setAgree] = useState(true);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col overflow-y-auto no-scrollbar px-6 pb-6">
        <h1 className="text-2xl font-extrabold">Kreye kont ou</h1>
        <p className="mt-1 text-muted-foreground">
          Sa pran mwens pase yon minit.
        </p>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            push("otp");
          }}
        >
          <Field
            label="Non konplè"
            icon={User}
            placeholder="Non ou"
            autoComplete="name"
          />
          <Field
            label="Nimewo telefòn"
            icon={Phone}
            type="tel"
            inputMode="tel"
            placeholder="+509 3 XX XX XX"
            autoComplete="tel"
          />
          <Field
            label="Chwazi yon tag piYès"
            icon={AtSign}
            placeholder="tagou"
            hint="Se konsa moun ap voye lajan ban ou — tankou @tagou."
          />

          <button
            type="button"
            onClick={() => setAgree((a) => !a)}
            className="flex items-start gap-3 rounded-2xl bg-secondary p-4 text-left"
          >
            <span
              className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-200 ${
                agree
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card"
              }`}
            >
              {agree ? <Check className="size-4" strokeWidth={3} /> : null}
            </span>
            <span className="text-sm text-muted-foreground">
              Mwen dakò ak{" "}
              <span className="font-semibold text-foreground">
                Kondisyon yo
              </span>{" "}
              ak{" "}
              <span className="font-semibold text-foreground">
                Règleman sou vi prive a
              </span>
              .
            </span>
          </button>

          <PrimaryButton type="submit" disabled={!agree} className="mt-2">
            Kontinye
          </PrimaryButton>
        </form>

        <div className="mt-auto pt-6 text-center text-sm text-muted-foreground">
          Ou gen yon kont deja?{" "}
          <button
            type="button"
            onClick={() => replace("login")}
            className="font-bold text-primary hover:underline"
          >
            Konekte
          </button>
        </div>
      </div>
    </div>
  );
}
