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
import { GoogleLogo, AppleLogo, SocialButton } from '../social-logos'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(\+509)?\d{8}$/

function normalizeIdentifier(val: string): string {
  if (val.includes('@')) return val.trim().toLowerCase()
  const digits = val.replace(/[^\d]/g, '')
  if (digits.startsWith('509') && digits.length === 11) return `+${digits}`
  if (digits.length === 8) return `+509${digits}`
  return val.trim()
}

type Step = 'identifier' | 'password'

export function LoginScreen() {
  const { push, replace, back } = useNav()
  const { showToast } = useToast()
  const [step, setStep] = useState<Step>('identifier')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEmail = identifier.includes('@')
  const idValid = isEmail ? EMAIL_RE.test(identifier.trim().toLowerCase()) : PHONE_RE.test(identifier.replace(/[\s\-]/g, ''))

  const continueToPassword = () => {
    if (!idValid) {
      setError(isEmail ? 'Imèl la pa valid.' : 'Nimewo a dwe gen 8 chif (egz. +509 3441 2288).')
      return
    }
    setError(null)
    setStep('password')
  }

  const handleBlur = () => {
    if (identifier.trim() && !idValid) {
      setError(isEmail ? 'Imèl la pa valid.' : 'Nimewo a dwe gen 8 chif (egz. +509 3441 2288).')
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text')
    setTimeout(() => {
      const current = (pasted || identifier).trim()
      const emailOk = EMAIL_RE.test(current.toLowerCase())
      const phoneOk = PHONE_RE.test(current.replace(/[\s\-]/g, ''))
      if (current && !emailOk && !phoneOk) {
        setError('Idantifyan an pa valid — kole imèl oswa telefòn (+509 8 chif).')
      }
    }, 50)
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
    const normalized = normalizeIdentifier(identifier)
    push('otp', {
      channel: isEmail ? 'email' : 'sms',
      destination: normalized,
    })
  }

  const social = async (name: string) => {
    showToast(`Connexion via ${name}…`, 'info')
    await new Promise(r => setTimeout(r, 1500))
    const provider = name === 'Google' ? 'google' : 'apple'
    push('otp', { providerId: provider })
    showToast(`Connecté via ${name}!`, 'success')
  }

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
                    onBlur={handleBlur}
                    onPaste={handlePaste}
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
                  onClick={() => push('forgot-password', { destination: identifier })}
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
              <SocialButton
                provider="google"
                onClick={() => social('Google')}
              />
              <SocialButton
                provider="apple"
                onClick={() => social('Apple')}
              />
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