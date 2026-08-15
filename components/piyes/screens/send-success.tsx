// components\piyes\screens\send-success.tsx

"use client";

import { useNav } from "../navigation";
import { PrimaryButton } from "../primary-button";
import { Avatar } from "../avatar";
import { formatShortHTG } from "@/lib/format";
import { Check, Share2, Repeat } from "lucide-react";

export function SendSuccessScreen() {
  const { payload, reset } = useNav();
  const contact = payload.contact;
  const amount = payload.amount ?? 0;
  const note = payload.note;

  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="animate-pop flex size-24 items-center justify-center rounded-full bg-primary-foreground/15 ring-1 ring-primary-foreground/25">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary-foreground text-primary">
            <Check className="size-9" strokeWidth={3} />
          </div>
        </div>

        <p className="mt-8 text-sm font-medium text-primary-foreground/70">
          Lajan an voye
        </p>
        <p className="mt-2 text-4xl font-extrabold tracking-tight tabular-nums">
          {formatShortHTG(amount)}
        </p>

        {contact ? (
          <div className="mt-8 flex items-center gap-3 rounded-full bg-primary-foreground/10 py-2 pl-2 pr-5">
            <Avatar
              initials={contact.initials}
              color={contact.avatarColor}
              size="sm"
            />
            <div className="text-left">
              <p className="text-sm font-semibold leading-tight">
                {contact.name}
              </p>
              <p className="text-xs text-primary-foreground/60">
                {contact.tag}
              </p>
            </div>
          </div>
        ) : null}

        {note ? (
          <p className="mt-5 max-w-60 text-pretty text-sm text-primary-foreground/70">
            {'"'}
            {note}
            {'"'}
          </p>
        ) : null}
      </div>

      <div className="px-6 pb-8">
        <div className="mb-4 flex gap-3">
          <button className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-foreground/10 py-3 text-sm font-semibold transition active:scale-[0.97]">
            <Share2 className="size-4" />
            Pataje resi
          </button>
          <button className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-foreground/10 py-3 text-sm font-semibold transition active:scale-[0.97]">
            <Repeat className="size-4" />
            Voye ankò
          </button>
        </div>
        <PrimaryButton variant="onPrimary" onClick={() => reset("home")}>
          Fini
        </PrimaryButton>
      </div>
    </div>
  );
}
