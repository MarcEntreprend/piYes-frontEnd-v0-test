'use client'

import { useState } from 'react'
import { Mail, ArrowRight, ShieldCheck } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { currentUser } from '@/lib/data/user'
import { mockOtpRequested } from '@/data'

export function ForgotPasswordScreen() {
  const { push } = useNav()
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
            <ShieldCheck className="size-8" strokeWidth={2.2} />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold">Tcheke boit mail ou</h1>
          <p className="mt-2 text-pretty text-muted-foreground">
            {mockOtpRequested.message} Kòd la valab pandan{' '}
            <span className="font-semibold text-foreground">{mockOtpRequested.expiresInSeconds / 60} minit</span>.
          </p>
          <PrimaryButton
            variant="secondary"
            className="mt-8"
            onClick={() => push('otp')}
          >
            Antre kòd la
          </PrimaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col px-6">
        <h1 className="text-2xl font-extrabold">Ou bliye modpas?</h1>
        <p className="mt-1 text-pretty text-muted-foreground">
          Nou pral voye yon kòd verifikasyon sou boit mail ou pou reyalimite modpas la.
        </p>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
        >
          <Field
            label="Adrès imèl ou"
            icon={Mail}
            type="email"
            inputMode="email"
            placeholder="non@gmail.com"
            defaultValue={currentUser.email}
            autoComplete="email"
          />
          <PrimaryButton type="submit" className="mt-2">
            Voye kòd la
            <ArrowRight className="size-5" strokeWidth={2.2} />
          </PrimaryButton>
        </form>

        <div className="mt-auto pb-10 pt-6 text-center text-sm text-muted-foreground">
          Ou sonje li ankò?{' '}
          <button
            type="button"
            onClick={() => push('login')}
            className="font-bold text-primary hover:underline"
          >
            Konekte
          </button>
        </div>
      </div>
    </div>
  )
}
