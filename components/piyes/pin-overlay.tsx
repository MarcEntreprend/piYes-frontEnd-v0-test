'use client'

import { useEffect, useState } from 'react'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { Keypad } from './keypad'
import { ForgotPinSheet } from './forgot-pin-sheet'
import { verifyPinMock, setDemoPin } from '@/lib/data/user'
import { cn } from '@/lib/utils'

const LENGTH = 4
const MAX_ATTEMPTS = 3
const LOCKOUT_SECONDS = 10

/** Codes trop faibles — rejetés à la création (jamais à la vérification). */
export const WEAK_PINS = new Set([
  '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999',
  '1234', '4321', '0123', '1122', '1212',
])

const modeCopy: Record<PinMode, { title: string; sub: string }> = {
  unlock: { title: 'Debloke app la', sub: 'Antre kòd sekrè ou pou kontinye' },
  verify: { title: 'Konfime ak kòd ou', sub: 'Aksyon sa a bezwen kòd sekrè ou' },
  setup: { title: 'Kreye kòd sekrè ou', sub: 'Yon kòd 4 chif pou pwoteje chak peman' },
}

export type PinMode = 'unlock' | 'verify' | 'setup'

export function PinOverlay({
  mode,
  reason,
  onSuccess,
  onCancel,
  onForgot,
}: {
  mode: PinMode
  /** Contexte du verrouillage (ex. "Inactivité 5 min") — affiché sous le sous-titre. */
  reason?: string
  onSuccess: (pin: string) => void
  onCancel?: () => void
  /** Comportement custom du lien forgot. Sinon : flow OTP → nouveau PIN interne. */
  onForgot?: () => void
}) {
  const [pin, setPin] = useState('')
  const [hidden, setHidden] = useState(true)
  const [shake, setShake] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [lockout, setLockout] = useState(0)
  const [checking, setChecking] = useState(false)
  // Récupération PIN intégrée (OTP SMS/email/TOTP → nouveau PIN).
  const [forgotOpen, setForgotOpen] = useState(false)

  // Setup : deux passes (création puis confirmation).
  const [phase, setPhase] = useState<'create' | 'confirm'>('create')
  const [firstPin, setFirstPin] = useState('')

  // Lockout countdown.
  useEffect(() => {
    if (lockout <= 0) return
    const t = setTimeout(() => setLockout((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [lockout])

  const fail = (msg: string) => {
    setError(msg)
    setShake(true)
    setPin('')
    if (navigator.vibrate) navigator.vibrate(120)
    const t = setTimeout(() => {
      setShake(false)
      setError(null)
    }, 900)
    return () => clearTimeout(t)
  }

  // Vérification automatique quand le code est complet (unlock / verify).
  useEffect(() => {
    if (mode === 'setup' || pin.length !== LENGTH || lockout > 0) return
    let cancelled = false
    setChecking(true)
    void verifyPinMock(pin).then((ok) => {
      if (cancelled) return
      setChecking(false)
      if (ok) {
        onSuccess(pin)
      } else {
        const next = attempts + 1
        setAttempts(next)
        if (next >= MAX_ATTEMPTS) {
          setLockout(LOCKOUT_SECONDS)
          setAttempts(0)
          fail(`Twòp tantativ. Eseye ankò nan ${LOCKOUT_SECONDS} segond.`)
        } else {
          fail(`Kòd pa bon. ${MAX_ATTEMPTS - next} tantativ ki rete.`)
        }
      }
    })
    return () => {
      cancelled = true
      setChecking(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin])

  // Setup : progression create → confirm → succès.
  useEffect(() => {
    if (mode !== 'setup' || pin.length !== LENGTH) return

    if (phase === 'create') {
      if (WEAK_PINS.has(pin)) {
        fail('Kòd twò fèb. Pa sèvi ak yon sekans evidan.')
        return
      }
      setFirstPin(pin)
      setPhase('confirm')
      setPin('')
      return
    }

    if (pin === firstPin) {
      onSuccess(pin)
    } else {
      fail('Kòd yo pa menm. Kòmanse ankò.')
      setPhase('create')
      setFirstPin('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin])

  // Texte dynamique pour le mode setup (2 passes avec libellés distincts).
  const setupCopy =
    mode === 'setup'
      ? phase === 'create'
        ? { title: 'Antre nouvo kòd la', sub: 'Chwazi 4 chif ki pa twò fèb' }
        : { title: 'Konfime nouvo kòd la', sub: 'Antre menm 4 chif yo yon lòt fwa' }
      : null

  const copy = setupCopy ?? modeCopy[mode]

  return (
    <div className="absolute inset-0 z-80 flex flex-col bg-background">
      <div className="flex flex-1 flex-col items-center px-6 pt-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <KeyRound className="size-7" strokeWidth={2} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">{copy.title}</h1>
        <p className="mt-1 text-pretty text-muted-foreground">        {copy.sub}</p>
        {reason ? (
          <p className="mt-2 rounded-full bg-accent/10 px-3 py-1 text-[11px] font-bold text-accent">
            {reason}
          </p>
        ) : null}

        {/* Digits */}
        <div className={cn('mt-10 flex gap-4', shake && 'animate-[piyes-shake_0.4s]', checking && 'opacity-60')}>
          {Array.from({ length: LENGTH }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'flex h-14 w-11 items-center justify-center rounded-xl border-2 text-2xl font-extrabold tabular-nums transition-all duration-200',
                error
                  ? 'border-destructive bg-destructive/8 text-destructive'
                  : i < pin.length
                    ? 'border-primary bg-primary/8 text-foreground'
                    : 'border-input bg-card text-muted-foreground',
              )}
            >
              {!hidden && pin[i] ? pin[i] : pin[i] ? '•' : ''}
            </span>
          ))}
        </div>

        {/* Feedback */}
        <p className="mt-4 min-h-5 text-sm font-semibold text-destructive">
          {checking ? 'N ap tcheke…' : error ?? ''}
        </p>

        {/* Show/hide + forgot */}
        <button
          type="button"
          onClick={() => setHidden((h) => !h)}
          className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          {hidden ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {hidden ? 'Montre kòd la' : 'Kache kòd la'}
        </button>

        {onForgot ? (
          <button
            type="button"
            onClick={onForgot}
            disabled={lockout > 0}
            className="mt-3 py-1 text-sm font-semibold text-primary hover:underline disabled:opacity-40"
          >
            Bliye kòd ou?
          </button>
        ) : (
          // Récupération intégrée — disponible sur tous les écrans de verrouillage.
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            disabled={lockout > 0}
            className="mt-3 py-1 text-sm font-semibold text-primary hover:underline disabled:opacity-40"
          >
            Bliye kòd ou?
          </button>
        )}
      </div>

      {/* Keypad — verrouillé pendant le lockout */}
      <div className={cn('px-6', lockout > 0 && 'pointer-events-none opacity-40')}>
        <Keypad
          onKey={(d) => !checking && lockout <= 0 && setPin((p) => (p.length < LENGTH ? p + d : p))}
          onDelete={() => setPin((p) => p.slice(0, -1))}
        />
      </div>

      {/* Annule — dans le flux, sous le clavier, bien espacé */}
      {onCancel ? (
        <div className="no-print px-6 pb-6 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-3 text-center text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            Anile
          </button>
        </div>
      ) : null}

      {/* Lockout banner */}
      {lockout > 0 ? (
        <div className="absolute inset-x-0 bottom-76 mx-auto w-fit animate-rise rounded-full bg-destructive px-5 py-2.5 text-sm font-bold text-white shadow-xl">
          Twòp tantativ — reeseye nan {lockout}s
        </div>
      ) : null}

      {/* Récupération PIN : OTP (renvoyable) → nouveau PIN → déverrouillé */}
      {forgotOpen ? (
        <ForgotPinSheet
          onClose={() => setForgotOpen(false)}
          onSuccess={(newPin) => {
            setForgotOpen(false)
            // Le nouveau PIN vient d'être créé : on considère l'identité
            // vérifiée et on poursuit le flux initial (unlock / verify).
            onSuccess(newPin)
          }}
        />
      ) : null}
    </div>
  )
}
