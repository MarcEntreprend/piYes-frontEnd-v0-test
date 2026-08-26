'use client'

import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { Keypad } from './keypad'
import { ForgotPinSheet } from './forgot-pin-sheet'
import { verifyPinMock } from '@/lib/data/user'
import { cn } from '@/lib/utils'

const PIN_LENGTH = 4
const MAX_ATTEMPTS = 3

/**
 * Sheet de confirmation PIN sécurisée (v0 PinOverlay mode verify) :
 * vérification réelle via /user/pin/verify mock, tentatives limitées,
 * shake sur échec. `onError` reçoit le verrouillage après 3 échecs.
 * Inclut le chemin « Bliye PIN » (OTP → nouveau PIN) qui poursuit l'action.
 */
export function SecurePinSheet({
  title = 'Antre kòd sekrè ou',
  sub = 'Pou konfime tranzaksyon an',
  onSuccess,
  onClose,
  onError,
}: {
  title?: string
  sub?: string
  onSuccess: (pin: string) => void
  onClose: () => void
  onError?: (message: string) => void
}) {
  const [pin, setPin] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [shake, setShake] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return
    let cancelled = false
    setChecking(true)
    void verifyPinMock(pin).then((ok) => {
      if (cancelled) return
      setChecking(false)
      if (ok) {
        onSuccess(pin)
        return
      }
      const next = attempts + 1
      setAttempts(next)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setPin('')
      if (next >= MAX_ATTEMPTS) {
        onError?.('Twòp tantativ — tranzaksyon an anile.')
      } else {
        setError(`Kòd pa bon. ${MAX_ATTEMPTS - next} tantativ ki rete.`)
        setTimeout(() => setError(null), 2500)
      }
    })
    return () => {
      cancelled = true
      setChecking(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin])

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        <div className="flex flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="size-6" strokeWidth={2.2} />
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-primary/8 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary">
            Konfimasyon
          </span>
          <h2 className="mt-3 text-lg font-extrabold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
          <div className={cn('mt-5 flex gap-4', shake && 'animate-[piyes-shake_0.4s]', checking && 'opacity-60')}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  'size-4 rounded-full transition-all duration-200',
                  error ? 'bg-destructive' : i < pin.length ? 'scale-110 bg-primary' : 'bg-input',
                )}
              />
            ))}
          </div>
          <p className="mt-3 min-h-4 text-xs font-semibold text-destructive">
            {checking ? 'N ap tcheke…' : error ?? ''}
          </p>
        </div>
        <Keypad
          className="mt-4"
          onKey={(d) => !checking && setPin((p) => (p.length < PIN_LENGTH ? p + d : p))}
          onDelete={() => setPin((p) => p.slice(0, -1))}
        />
        {/* Bliye PIN — récupération OTP puis poursuite de l'action */}
        <button
          type="button"
          onClick={() => setForgotOpen(true)}
          className="mt-2 w-full py-1.5 text-center text-xs font-semibold text-primary hover:underline"
        >
          Bliye kòd ou?
        </button>
      </div>

      {/* Récupération PIN partagée — onSuccess poursuit la tranzaksyon an */}
      {forgotOpen ? (
        <ForgotPinSheet
          onClose={() => setForgotOpen(false)}
          onSuccess={(newPin) => {
            setForgotOpen(false)
            // Nouveau PIN défini → identité confirmée, on continue l'action.
            onSuccess(newPin)
          }}
        />
      ) : null}
    </div>
  )
}
