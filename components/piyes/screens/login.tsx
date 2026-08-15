'use client'

import { useState } from 'react'
import { Phone, Lock, Eye, EyeOff } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { currentUser } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'

export function LoginScreen() {
  const { push, replace } = useNav()
  const [show, setShow] = useState(false)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col px-6">
        <h1 className="text-2xl font-extrabold">Bon retou!</h1>
        <p className="mt-1 text-muted-foreground">Konekte pou w kontinye.</p>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            push('otp')
          }}
        >
          <Field
            label="Nimewo telefòn"
            icon={Phone}
            type="tel"
            inputMode="tel"
            placeholder="+509 3 XX XX XX"
            defaultValue={currentUser.phone}
            autoComplete="tel"
          />
          <div>
            <Field
              label="Modpas"
              icon={Lock}
              type={show ? 'text' : 'password'}
              placeholder="••••••••"
              defaultValue={appConfig.defaultLoginPassword}
              autoComplete="current-password"
            />
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {show ? 'Kache modpas' : 'Montre modpas'}
              </button>
              <button
                type="button"
                onClick={() => push('forgot-password')}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Ou bliye modpas?
              </button>
            </div>
          </div>

          <PrimaryButton type="submit" className="mt-2">
            Konekte
          </PrimaryButton>
        </form>

        <div className="mt-auto pb-10 pt-6 text-center text-sm text-muted-foreground">
          Ou pa gen kont?{' '}
          <button
            type="button"
            onClick={() => replace('register')}
            className="font-bold text-primary hover:underline"
          >
            Enskri kounye a
          </button>
        </div>
      </div>
    </div>
  )
}
