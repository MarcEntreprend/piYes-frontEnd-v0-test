// components\piyes\screens\otp.tsx

"use client";

import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { StatusBar } from "../status-bar";
import { ScreenHeader } from "../screen-header";
import { Keypad } from "../keypad";
import { PrimaryButton } from "../primary-button";
import { cn } from "@/lib/utils";
import { useNav } from "../navigation";

const LENGTH = 5;

export function OtpScreen() {
  const { push } = useNav();
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const complete = code.length === LENGTH;

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col px-6">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MessageSquare className="size-7" strokeWidth={2} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Antre kòd la</h1>
        <p className="mt-1 text-pretty text-muted-foreground">
          Nou voye yon kòd 5 chif pa SMS sou{" "}
          <span className="font-semibold text-foreground">+509 3 44 12 88</span>
          .
        </p>

        <div className="mt-8 flex justify-center gap-3">
          {Array.from({ length: LENGTH }).map((_, i) => {
            const filled = i < code.length;
            const active = i === code.length;
            return (
              <div
                key={i}
                className={cn(
                  "flex h-16 w-12 items-center justify-center rounded-2xl border-2 text-2xl font-extrabold tabular-nums transition-all duration-200",
                  filled
                    ? "border-primary bg-primary/8 text-foreground"
                    : active
                      ? "border-primary bg-card"
                      : "border-input bg-card text-muted-foreground",
                )}
              >
                {code[i] ?? ""}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          {seconds > 0 ? (
            <span>
              Voye ankò nan{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {seconds}s
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setSeconds(30)}
              className="font-bold text-primary hover:underline"
            >
              Voye kòd la ankò
            </button>
          )}
        </div>

        <div className="mt-auto pb-4">
          <Keypad
            onKey={(d) => setCode((c) => (c.length < LENGTH ? c + d : c))}
            onDelete={() => setCode((c) => c.slice(0, -1))}
          />
          <PrimaryButton
            disabled={!complete}
            onClick={() => push("pin-setup")}
            className="mt-2"
          >
            Verifye
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
