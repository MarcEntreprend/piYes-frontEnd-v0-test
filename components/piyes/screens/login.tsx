'use client'

import { useEffect, useState } from 'react'
import {
  Phone,
  Lock,
  Eye,
  EyeOff,
  WifiOff,
  Mail,
  UserRound,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { cn } from '@/lib/utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(\+509)?\d{8}$/

type Step = 'identifier' | 'password'

export function LoginScreen() {
  const { push, replace } = useNav()
  const { showToast } = useToast()
  const [step, setStep] = useState<Step>('identifier')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEmail = identifier.includes('@')
  const idValid = isEmail ? EMAIL_RE.test(identifier) : PHONE_RE.test(identifier.replace(/\s/g, ''))

  // Validation v0 : email regex OU téléphone haïtien (+509, 8 chiffres).
  const continueToPassword = () => {
    if (!idValid) {
      setError(isEmail ? 'Imèl la pa valid.' : 'Nimewo a dwe gen 8 chif (egz. +509 3441 2288).')
      return
    }
    setError(null)
    setStep('password')
  }

  const submit = () => {
    if (!navigator.onLine) {
      showToast('Pa gen entènèt — tcheke koneksyon ou.', 'error')
      return
    }
    if (password.length < 6) {
      setError('Modpas la dwe gen omwen 6 karaktè.')
      return
    }
    // POST /auth/login (mock) — MFA si nouvo aparèy.
    setError(null)
    push('otp', {
      channel: isEmail ? 'email' : 'sms',
      destination: identifier,
    })
  }

  const social = (name: string) => showToast(`${name} — bientôt disponible.`, 'info')

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        onBack={
          step === 'password'
            ? () => {
                setStep('identifier')
                setError(null)
              }
            : undefined
        }
      />

      <div className="flex flex-1 flex-col px-6">
        {step === 'identifier' ? (
          <>
            <h1 className="text-2xl font-extrabold">Bon retou!</h1>
            <p className="mt-1 text-muted-foreground">Antre imèl oswa telefòn ou.</p>

            <div className="mt-8 space-y-4">
              <div
                className={cn(
                  'flex items-center gap-2.5 rounded-2xl border bg-card px-4 focus-within:ring-4',
                  error
                    ? 'border-destructive focus-within:ring-destructive/12'
                    : 'border-input focus-within:border-primary focus-within:ring-primary/12',
                )}
              >
                {identifier.includes('@') ? (
                  <Mail className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
                ) : (
                  <Phone className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
                )}
                <input
                  autoFocus
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value)
                    setError(null)
                  }}
                  inputMode={identifier.includes('@') ? 'email' : 'tel'}
                  autoComplete="username"
                  placeholder="ou@egzanp.com · +509 3441 2288"
                  className="h-14 w-full bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground/60"
                />
              </div>
              {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

              <PrimaryButton disabled={identifier.trim().length === 0} onClick={continueToPassword}>
                Kontinye
              </PrimaryButton>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold">Antre modpas ou</h1>
            {/* Aperçu identifiant (v0) */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-secondary p-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                {isEmail ? <Mail className="size-5" /> : <UserRound className="size-5" />}
              </span>
              <p className="truncate text-sm font-semibold">{identifier}</p>
              <button
                type="button"
                onClick={() => setStep('identifier')}
                className="ml-auto text-xs font-bold text-primary hover:underline"
              >
                Chanje
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="relative">
                <Field
                  label="Modpas"
                  icon={Lock}
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError(null)
                  }}
                />
                {error ? (
                  <p className="mt-2 text-xs font-semibold text-destructive">{error}</p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? 'Kache modpas' : 'Montre modpas'}
                  className="absolute right-4 top-11 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => push('forgot-password')}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Ou bliye modpas?
              </button>

              <PrimaryButton disabled={password.length === 0} onClick={submit}>
                <Lock className="size-4.5" />
                Konekte
              </PrimaryButton>
            </div>
          </>
        )}

        {/* Social (mock v0) */}
        <div className="mt-8">
          <p className="text-center text-xs font-medium text-muted-foreground">oswa kontinye ak</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => social('Google')}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary text-sm font-bold transition active:scale-[0.97]"
            >
              <span className="text-base font-black text-[#4285F4]">G</span> Google
            </button>
            <button
              type="button"
              onClick={() => social('Apple')}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary text-sm font-bold transition active:scale-[0.97]"
            >
              <span className="text-base"></span> Apple
            </button>
          </div>
        </div>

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

      {/* Offline banner (v0) */}
      <OfflineBanner />
    </div>
  )
}

function OfflineBanner() {
  // Réactif : suit les changements de connexion pendant que l'écran est ouvert.
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  if (online) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-destructive py-2 text-white">
      <WifiOff className="size-3.5 animate-pulse" />
      <span className="text-xs font-bold uppercase tracking-widest">Pa gen entènèt</span>
    </div>
  )
}
