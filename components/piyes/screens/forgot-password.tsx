'use client'

import { useEffect, useState } from 'react'
import {
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Check,
  RefreshCcw,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { cn } from '@/lib/utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(\+509)?\d{8}$/
const OTP_LEN = 6

function normalizeIdentifier(val: string): string {
  if (val.includes('@')) return val.trim().toLowerCase()
  const digits = val.replace(/[^\d]/g, '')
  if (digits.startsWith('509') && digits.length === 11) return `+${digits}`
  if (digits.length === 8) return `+509${digits}`
  return val.trim()
}

type Step = 'identifier' | 'otp' | 'reset' | 'done'

/** Flow v0 : identifiant -> OTP 6 chif -> nouvo modpas + konfime -> siksè (auto-login). */
export function ForgotPasswordScreen() {
  const { payload, replace, reset } = useNav()
  const { showToast } = useToast()
  const [step, setStep] = useState<Step>('identifier')
  const [identifier, setIdentifier] = useState(payload.destination ?? '')
  const [otp, setOtp] = useState('')
  const [resend, setResend] = useState(30)
  const [pwd, setPwd] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Resend countdown (étape OTP).
  useEffect(() => {
    if (step !== 'otp' || resend <= 0) return
    const t = setTimeout(() => setResend((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [step, resend])

  const sendCode = () => {
    const isEmail = identifier.includes('@')
    const valid = isEmail ? EMAIL_RE.test(identifier.trim().toLowerCase()) : PHONE_RE.test(identifier.replace(/[\s\-]/g, ''))
    if (!valid) {
      setError(isEmail ? 'Antre yon imèl valid.' : 'Nimewo a dwe gen 8 chif.')
      return
    }
    setError(null)
    setStep('otp')
    setResend(30)
    const dest = normalizeIdentifier(identifier)
    setIdentifier(dest)
    showToast(isEmail ? 'Kod reyajisteman voye nan imèl ou.' : 'Kod voye via SMS.', 'info')
  }

  const verifyOtp = () => {
    if (otp.length !== OTP_LEN) return
    // POST /auth/otp/verify (mock) — tout kod 6 chif pase.
    setStep('reset')
  }

  const resetPwd = () => {
    if (pwd.length < 6) {
      setError('Modpas la dwe gen omwen 6 karaktè.')
      return
    }
    if (pwd !== confirm) {
      setError('Modpas yo pa menm.')
      return
    }
    // POST /auth/reset-password (mock) -> auto-login.
    setError(null)
    setStep('done')
    showToast('Modpas ou chanje!', 'success')
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        onBack={
          step === 'identifier'
            ? undefined
            : () => {
                setStep(step === 'reset' ? 'otp' : step === 'otp' ? 'identifier' : 'identifier')
                setError(null)
              }
        }
      />

      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-6 pb-6">
        {/* Stepper */}
        <div className="mt-2 flex gap-1.5">
          {(['identifier', 'otp', 'reset', 'done'] as Step[]).map((s, i) => (
            <span
              key={s}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i <= ['identifier', 'otp', 'reset', 'done'].indexOf(step) ? 'w-7 bg-primary' : 'w-3 bg-input',
              )}
            />
          ))}
        </div>

        {/* ------------------------------------------------ Identifier — imèl OU telefòn (V0: identifier) */}
        {step === 'identifier' ? (
          <>
            <h1 className="mt-6 text-2xl font-extrabold">Bliye modpas?</h1>
            <p className="mt-1 text-muted-foreground">
              Antre imèl ou oswa telefòn ou — n ap voye yon kod pou reyajiste l.
            </p>
            <div
              className={cn(
                'mt-8 flex items-center gap-2.5 rounded-2xl border bg-card px-4 focus-within:ring-4',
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
                type="text"
                inputMode={identifier.includes('@') ? 'email' : 'tel'}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  setError(null)
                }}
                placeholder="ou@egzanp.com · +509 3441 2288"
                className="h-14 w-full bg-transparent font-medium outline-none placeholder:text-muted-foreground/60"
              />
            </div>
            {error ? <p className="mt-2 text-xs font-semibold text-destructive">{error}</p> : null}
            <PrimaryButton className="mt-5" disabled={!identifier.trim()} onClick={sendCode}>
              Voye kòd la
            </PrimaryButton>
          </>
        ) : null}

        {/* ------------------------------------------------------- OTP */}
        {step === 'otp' ? (
          <>
            <h1 className="mt-6 text-2xl font-extrabold">Antre kòd la</h1>
            <p className="mt-1 text-muted-foreground">
              Nou voye yon kod 6 chif sou{' '}
              <span className="font-semibold text-foreground">{identifier}</span>.
            </p>

            <input
              autoFocus
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, OTP_LEN))}
              placeholder="······"
              className="mx-auto mt-8 block h-14 w-48 rounded-2xl border border-input bg-secondary text-center font-mono text-2xl font-bold tracking-[0.45em] outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
            />

            <div className="mt-5 text-center text-sm text-muted-foreground">
              {resend > 0 ? (
                <span>
                  Renvoye nan{' '}
                  <span className="font-semibold tabular-nums text-foreground">{resend}s</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setResend(30)
                    showToast('Nouvo kòd voye!', 'info')
                  }}
                  className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
                >
                  <RefreshCcw className="size-4" /> Renvoye kòd la
                </button>
              )}
            </div>

            <Keypad
              className="mx-auto mt-6 w-full max-w-72"
              onKey={(d) => setOtp((c) => (c.length < OTP_LEN ? c + d : c))}
              onDelete={() => setOtp((c) => c.slice(0, -1))}
            />
            <PrimaryButton className="mt-3" disabled={otp.length !== OTP_LEN} onClick={verifyOtp}>
              Verifye
            </PrimaryButton>
          </>
        ) : null}

        {/* ------------------------------------------------------ Reset */}
        {step === 'reset' ? (
          <>
            <h1 className="mt-6 text-2xl font-extrabold">Nouvo modpas</h1>
            <p className="mt-1 text-muted-foreground">Chwazi yon modpas solid (omwen 6 karaktè).</p>

            <label className="mt-7 block">
              <span className="mb-1.5 block px-1 text-sm font-semibold">Modpas</span>
              <span className="flex items-center gap-3 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                <Lock className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
                <input
                  autoFocus
                  type={show ? 'text' : 'password'}
                  value={pwd}
                  onChange={(e) => {
                    setPwd(e.target.value)
                    setError(null)
                  }}
                  className="h-14 w-full bg-transparent font-medium outline-none"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShow((s) => !s)}
                  className="shrink-0 text-muted-foreground"
                >
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </span>
            </label>

            <label className="mt-4 block">
              <span className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-sm font-semibold">Konfime</span>
                {confirm.length > 0 ? (
                  <span
                    className={cn(
                      'text-xs font-bold',
                      pwd === confirm ? 'text-success' : 'text-destructive',
                    )}
                  >
                    {pwd === confirm ? '✓ yo menm' : '✗ yo pa menm'}
                  </span>
                ) : null}
              </span>
              <span className="flex items-center gap-3 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                <Lock className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => {
                    setConfirm(e.target.value)
                    setError(null)
                  }}
                  className="h-14 w-full bg-transparent font-medium outline-none"
                />
              </span>
            </label>
            {error ? <p className="mt-2 text-xs font-semibold text-destructive">{error}</p> : null}

            <PrimaryButton
              className="mt-6"
              disabled={pwd.length < 6 || confirm.length === 0}
              onClick={resetPwd}
            >
              Reyajiste modpas la
            </PrimaryButton>
          </>
        ) : null}

        {/* ------------------------------------------------------- Done */}
        {step === 'done' ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <span className="animate-pop flex size-20 items-center justify-center rounded-full bg-success text-white shadow-xl">
              <Check className="size-10" strokeWidth={3} />
            </span>
            <h1 className="mt-6 text-2xl font-extrabold">Modpas chanje!</h1>
            {/* Auto-login (v0) — sesyon mock kreye dirèkteman apre reset. */}
            <PrimaryButton
              className="mt-8"
              onClick={() => {
                showToast('Ou konekte otomatikman.', 'success')
                reset('home')
              }}
            >
              Antre nan app la
            </PrimaryButton>
            <button
              type="button"
              onClick={() => replace('login')}
              className="mt-4 py-2 text-center text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Konekte manyèlman pito
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
