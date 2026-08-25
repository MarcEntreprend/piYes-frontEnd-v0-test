// components/piyes/screens/login.tsx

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

// === LOGOS ===
function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

function AppleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  )
}

export function LoginScreen() {
  const { push, replace, back } = useNav()
  const { showToast } = useToast()
  const [step, setStep] = useState<Step>('identifier')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEmail = identifier.includes('@')
  const idValid = isEmail ? EMAIL_RE.test(identifier) : PHONE_RE.test(identifier.replace(/\s/g, ''))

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
    setError(null)
    push('otp', {
      channel: isEmail ? 'email' : 'sms',
      destination: identifier,
    })
  }

  const social = (name: string) => showToast(`${name} — bientôt disponible.`, 'info')

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        onBack={
          step === 'password'
            ? () => {
              setStep('identifier')
              setError(null)
            }
            : back
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-6 pt-2">
          {step === 'identifier' ? (
            <>
              <div>
                <h1 className="text-2xl font-extrabold">Bon retou!</h1>
                <p className="mt-1 text-muted-foreground">Antre imèl oswa telefòn ou.</p>
              </div>

              <div className="space-y-4">
                <div
                  className={cn(
                    'flex items-center gap-2.5 rounded-2xl border bg-card px-4 shadow-sm focus-within:ring-4',
                    error
                      ? 'border-destructive focus-within:ring-destructive/12'
                      : 'border-border/70 focus-within:border-primary focus-within:ring-primary/12',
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
                {error && <p className="text-xs font-semibold text-destructive">{error}</p>}

                <PrimaryButton disabled={identifier.trim().length === 0} onClick={continueToPassword}>
                  Kontinye
                </PrimaryButton>
              </div>
            </>
          ) : (
            <>
              <div>
                <h1 className="text-2xl font-extrabold">Antre modpas ou</h1>
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-sm">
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
              </div>

              <div className="space-y-4">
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
                  {error && <p className="mt-2 text-xs font-semibold text-destructive">{error}</p>}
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

          {/* Social login */}
          <div>
            <p className="text-center text-xs font-medium text-muted-foreground">oswa kontinye ak</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => social('Google')}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.97]"
              >
                <GoogleLogo className="size-5 shrink-0" />
                Google
              </button>
              <button
                type="button"
                onClick={() => social('Apple')}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.97]"
              >
                <AppleLogo className="size-5 shrink-0" />
                Apple
              </button>
            </div>
          </div>

          <div className="pt-4 text-center text-sm text-muted-foreground">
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

      <OfflineBanner />
    </div>
  )
}

function OfflineBanner() {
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
    <div className="flex shrink-0 items-center justify-center gap-2 bg-destructive py-2 text-white">
      <WifiOff className="size-3.5 animate-pulse" />
      <span className="text-xs font-bold uppercase tracking-widest">Pa gen entènèt</span>
    </div>
  )
}