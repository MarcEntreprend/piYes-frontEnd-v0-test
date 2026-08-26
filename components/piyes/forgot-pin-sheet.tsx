// components/piyes/forgot-pin-sheet.tsx
//
// Récupération PIN partagée (port v0) — utilisée partout où le PIN est
// demandé : verrouillage idle, login, actions sensibles.
//
// Étape 0 : l'utilisateur CHOISIT sa méthode de vérification :
//   📱 SMS · ✉️ Imèl · 🔐 App otantifikatè (si MFA active)
//   Toutes fonctionnent — c'est l'utilisateur qui prend celui qu'il a.
// Étape 1 : code 6 chiffres (renvoi 30 s pour SMS/email ; TOTP = code tournant)
// Étape 2 : nouveau PIN ×2 (codes faibles rejetés, règle PinOverlay)

'use client'

import { useEffect, useState } from 'react'
import { KeyRound, MailCheck, Smartphone, ShieldCheck, Check } from 'lucide-react'
import { Keypad } from './keypad'
import { useToast } from './toast'
import { setDemoPin, updateUserMock, currentUser } from '@/lib/data/user'
import { mockOtpCodes } from '@/data'
import { WEAK_PINS } from './pin-overlay'
import { cn } from '@/lib/utils'

const OTP_LENGTH = 6
const PIN_LENGTH = 4

type Method = 'sms' | 'email' | 'totp'

function maskEmail(email: string): string {
  if (!email.includes('@')) return email
  const [user, domain] = email.split('@')
  return `${user.slice(0, 1)}${'•'.repeat(Math.max(user.length - 1, 2))}@${domain}`
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return phone
  return `${phone.slice(0, Math.max(phone.length - 4, 5))}•••• ${digits.slice(-4)}`
}

export function ForgotPinSheet({
  onClose,
  /** Appelé après que le nouveau PIN est défini. */
  onSuccess,
}: {
  onClose: () => void
  onSuccess: (newPin: string) => void
}) {
  const { showToast } = useToast()
  const mfaOn =
    typeof window !== 'undefined' && localStorage.getItem('piyes-mfa') === '1'

  const [stage, setStage] = useState<'choose' | 'otp' | 'pin-create' | 'pin-confirm'>(
    'choose',
  )
  const [method, setMethod] = useState<Method | null>(null)
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(false)
  const [seconds, setSeconds] = useState(30)

  const [pin, setPin] = useState('')
  const [firstPin, setFirstPin] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)

  // Compte à rebours de renvoi (SMS / email uniquement).
  useEffect(() => {
    if (seconds <= 0 || method === 'totp') return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds, method])

  const failPin = (msg: string) => {
    setPinError(msg)
    setShake(true)
    setPin('')
    if (navigator.vibrate) navigator.vibrate(100)
    setTimeout(() => {
      setShake(false)
      setPinError(null)
    }, 900)
  }

  // Étape OTP : auto-vérification quand complet.
  useEffect(() => {
    if (stage !== 'otp' || otp.length !== OTP_LENGTH) return
    // Démo : même code pour les 3 canaux (backend enverrait des codes distincts).
    if (otp === mockOtpCodes.resetOtp) {
      setStage('pin-create')
    } else {
      setOtpError(true)
      setTimeout(() => {
        setOtpError(false)
        setOtp('')
      }, 800)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp])

  // Étapes PIN : create → confirm.
  useEffect(() => {
    if ((stage !== 'pin-create' && stage !== 'pin-confirm') || pin.length !== PIN_LENGTH)
      return

    if (stage === 'pin-create') {
      if (WEAK_PINS.has(pin)) {
        failPin('Kòd twò fèb. Pa sèvi ak yon sekans evidan.')
        return
      }
      setFirstPin(pin)
      setStage('pin-confirm')
      setPin('')
      return
    }

    if (pin === firstPin) {
      // POST /user/pin (mock) — actif immédiatement.
      setDemoPin(pin)
      updateUserMock({ pinHash: pin })
      onSuccess(pin)
    } else {
      failPin('Kòd yo pa menm. Kòmanse ankò.')
      setStage('pin-create')
      setFirstPin('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin])

  const pickMethod = (m: Method) => {
    setMethod(m)
    setSeconds(30)
    setStage('otp')
    showToast(
      m === 'sms'
        ? 'Kòd voye pa SMS.'
        : m === 'email'
          ? 'Kòd voye sou imèl ou.'
          : 'Antre kòd otantifikatè a.',
      'info',
    )
  }

  const methods: {
    id: Method
    label: string
    detail: string
    Icon: typeof Smartphone
    available: boolean
  }[] = [
    {
      id: 'sms',
      label: 'SMS',
      detail: maskPhone(currentUser.phone || '+509 3441 2288'),
      Icon: Smartphone,
      available: true,
    },
    {
      id: 'email',
      label: 'Imèl',
      detail: maskEmail(currentUser.email || 'ou@piyes.ht'),
      Icon: MailCheck,
      available: true,
    },
    {
      id: 'totp',
      label: 'App otantifikatè',
      detail: 'Google Authenticator · Authy…',
      Icon: ShieldCheck,
      available: mfaOn,
    },
  ]

  const copy = {
    choose: {
      title: 'Kijman ou vle verifye?',
      sub: 'Chwazi yon metòd — tout mache.',
    },
    otp: {
      title:
        method === 'totp'
          ? 'Kòd otantifikatè a'
          : method === 'sms'
            ? 'Kòd SMS'
            : 'Kòd imèl',
      sub:
        method === 'totp'
          ? 'Ouvri app otantifikatè ou epi antre kòd 6 chif pi resan an.'
          : `Nou voye yon kòd 6 chif pa ${method === 'sms' ? 'SMS' : 'imèl'} sou ${
              method === 'sms'
                ? maskPhone(currentUser.phone || '')
                : maskEmail(currentUser.email || '')
            }.`,
    },
    'pin-create': { title: 'Nouvo kòd sekrè', sub: 'Chwazi 4 chif ki pa twò fèb' },
    'pin-confirm': { title: 'Konfime nouvo kòd la', sub: 'Antre menm 4 chif yo ankò' },
  }[stage]

  return (
    <div className="absolute inset-0 z-90 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative max-h-[92%] overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <KeyRound className="size-6" strokeWidth={2.2} />
          </span>
          <h2 className="mt-3 text-lg font-extrabold">{copy.title}</h2>
          <p className="mt-1 max-w-72 text-sm text-muted-foreground">{copy.sub}</p>
        </div>

        {/* ── Étape 0 : choix de la méthode ── */}
        {stage === 'choose' ? (
          <div className="mt-5 flex flex-col gap-2">
            {methods.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={!m.available}
                onClick={() => pickMethod(m.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition active:scale-[0.98]',
                  m.available
                    ? 'border-border/70 bg-card hover:border-primary/40'
                    : 'cursor-not-allowed border-border/40 bg-secondary/40 opacity-50',
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <m.Icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-tight">{m.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {m.detail}
                  </span>
                </span>
                {!m.available ? (
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    MFA ki pa aktif
                  </span>
                ) : (
                  <ChevronSpacer />
                )}
              </button>
            ))}
            {!mfaOn ? (
              <p className="mt-1 px-1 text-[11px] leading-relaxed text-muted-foreground">
                💡 Aktive MFA nan Sekirite pou debloke opsyon app otantifikatè a.
              </p>
            ) : null}
          </div>
        ) : null}

        {/* ── Étape 1 : code ── */}
        {stage === 'otp' ? (
          <>
            <input
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))
                setOtpError(false)
              }}
              inputMode="numeric"
              autoFocus
              placeholder="••••••"
              aria-label="Kòd verifikasyon"
              className={cn(
                'mx-auto mt-5 block h-14 w-56 rounded-2xl border bg-card text-center font-mono text-2xl font-extrabold tracking-[0.35em] outline-none focus:ring-4',
                otpError
                  ? 'border-destructive focus:ring-destructive/12'
                  : 'border-input focus:border-primary focus:ring-primary/12',
              )}
            />
            <p className="mt-2 min-h-4 text-center text-xs font-semibold text-destructive">
              {otpError ? 'Kòd pa kòrèk.' : ''}
            </p>

            {/* Renvoi — SMS/email uniquement (TOTP est un code tournant) */}
            {method !== 'totp' ? (
              <div className="text-center text-sm text-muted-foreground">
                {seconds > 0 ? (
                  <span>
                    Renvoye nan{' '}
                    <span className="font-semibold tabular-nums text-foreground">
                      {seconds}s
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSeconds(30)
                      showToast(
                        method === 'sms'
                          ? 'Nouvo kòd voye pa SMS.'
                          : 'Nouvo kòd voye sou imèl ou.',
                        'info',
                      )
                    }}
                    className="font-bold text-primary hover:underline"
                  >
                    Pa resevwa? Renvoye kòd la
                  </button>
                )}
              </div>
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                Kòd la chanje tout 30 segond — pran pi resan an.
              </p>
            )}

            {/* Changer de méthode */}
            <button
              type="button"
              onClick={() => {
                setStage('choose')
                setOtp('')
              }}
              className="mx-auto mt-3 block text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              Sèvi ak yon lòt metòd
            </button>

            <p className="mx-auto mt-3 w-fit rounded-xl bg-secondary px-3 py-2 text-[11px] font-semibold text-muted-foreground">
              Mòd demo — kòd la se{' '}
              <span className="font-mono font-bold text-foreground">
                {mockOtpCodes.resetOtp}
              </span>
            </p>
          </>
        ) : null}

        {/* ── Étape 2 : nouveau PIN (dots + keypad) ── */}
        {stage === 'pin-create' || stage === 'pin-confirm' ? (
          <>
            <div
              className={cn(
                'mx-auto mt-5 flex w-fit gap-4',
                shake && 'animate-[piyes-shake_0.4s]',
              )}
            >
              {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'flex h-14 w-11 items-center justify-center rounded-xl border-2 text-2xl font-extrabold tabular-nums transition-all',
                    pinError
                      ? 'border-destructive bg-destructive/8 text-destructive'
                      : i < pin.length
                        ? 'border-primary bg-primary/8 text-foreground'
                        : 'border-input bg-card text-muted-foreground',
                  )}
                >
                  {pin[i] ? '•' : ''}
                </span>
              ))}
            </div>
            <p className="mt-3 min-h-4 text-center text-xs font-semibold text-destructive">
              {pinError ?? ''}
            </p>
            <Keypad
              className="mt-2"
              onKey={(d) => setPin((p) => (p.length < PIN_LENGTH ? p + d : p))}
              onDelete={() => setPin((p) => p.slice(0, -1))}
            />
          </>
        ) : null}
      </div>
    </div>
  )
}

/** Chevron décoratif aligné à droite des options disponibles. */
function ChevronSpacer() {
  return <Check className="size-4 shrink-0 text-muted-foreground/30" />
}
