'use client'

import { useEffect, useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { cn } from '@/lib/utils'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { currentUser } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'

const LENGTH = 6
const MAX_ATTEMPTS = 3

export function OtpScreen() {
  const { payload, push } = useNav()
  const { showToast } = useToast()
  // Canal actif — basculable email ↔ SMS si l'utilisateur n'a rien reçu.
  const [activeChannel, setActiveChannel] = useState<'email' | 'sms' | undefined>(
    payload.channel,
  )
  const channel = activeChannel === 'email' ? 'imèl' : 'SMS'
  const destination =
    payload.destination ?? (activeChannel === 'email' ? currentUser.email : currentUser.phone)

  const [code, setCode] = useState('')
  const [seconds, setSeconds] = useState(30)
  const [attempts, setAttempts] = useState(0)
  const [shake, setShake] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  // Vérification automatique — kod mock nan /data (config.mockOtpCode).
  useEffect(() => {
    if (code.length !== LENGTH || checking) return
    let cancelled = false
    setChecking(true)
    const t = setTimeout(() => {
      if (cancelled) return
      setChecking(false)
      if (code === appConfig.mockOtpCode) {
        push('pin-setup')
      } else {
        const next = attempts + 1
        setAttempts(next)
        setShake(true)
        setCode('')
        setTimeout(() => setShake(false), 500)
        setError(
          next >= MAX_ATTEMPTS
            ? 'Twòp tantativ — mande yon nouvo kòd.'
            : `Kòd pa bon. ${MAX_ATTEMPTS - next} tantativ ki rete.`,
        )
      }
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const locked = error?.startsWith('Twòp')

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col px-6">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MessageSquare className="size-7" strokeWidth={2} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Antre kòd la</h1>
        <p className="mt-1 text-pretty text-muted-foreground">
          Nou voye yon kòd 6 chif pa {channel} sou{' '}
          <span className="font-semibold text-foreground">{destination}</span>.
        </p>

        <div className={cn('mt-8 flex justify-center gap-2.5', shake && 'animate-[piyes-shake_0.4s]')}>
          {Array.from({ length: LENGTH }).map((_, i) => {
            const filled = i < code.length
            const active = i === code.length
            return (
              <div
                key={i}
                className={cn(
                  'flex h-16 w-11 items-center justify-center rounded-2xl border-2 text-2xl font-extrabold tabular-nums transition-all duration-200',
                  error
                    ? 'border-destructive bg-destructive/8 text-destructive'
                    : filled
                      ? 'border-primary bg-primary/8 text-foreground'
                      : active
                        ? 'border-primary bg-card'
                        : 'border-input bg-card text-muted-foreground',
                )}
              >
                {code[i] ?? ''}
              </div>
            )
          })}
        </div>

        {/* Feedback vérification */}
        <p
          className={cn(
            'mt-4 min-h-5 text-center text-sm font-semibold',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {checking ? 'N ap tcheke…' : error ?? ''}
        </p>

        <div className="text-center text-sm text-muted-foreground">
          {seconds > 0 ? (
            <span>
              Voye ankò nan{' '}
              <span className="font-semibold tabular-nums text-foreground">{seconds}s</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSeconds(30)
                setAttempts(0)
                setError(null)
              }}
              className="font-bold text-primary hover:underline"
            >
              Voye kòd la ankò
            </button>
          )}
        </div>

        {/* Pa resevwa? — bascule de canal email ↔ SMS (port v0) */}
        {activeChannel ? (
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Toujou pa resevwa?{' '}
            <button
              type="button"
              onClick={() => {
                const alt = activeChannel === 'email' ? 'sms' : 'email'
                setActiveChannel(alt)
                showToast(
                  alt === 'email'
                    ? `Kòd la voye sou imèl ou (${currentUser.email}).`
                    : `Kòd la voye pa SMS (${currentUser.phone}).`,
                  'info',
                )
                setSeconds(30)
              }}
              className="font-semibold text-primary hover:underline"
            >
              Eseye pa {activeChannel === 'email' ? 'SMS' : 'imèl'}
            </button>
          </p>
        ) : null}

        {/* Kod demo — modal test sèlman */}
        <p className="mt-3 rounded-xl bg-secondary px-3 py-2 text-center text-[11px] font-semibold text-muted-foreground">
          Modal demo — kòd la se{' '}
          <span className="font-mono font-bold text-foreground">{appConfig.mockOtpCode}</span>
        </p>

        <div className={cn('mt-auto pb-4', locked && 'pointer-events-none opacity-40')}>
          <Keypad
            onKey={(d) =>
              !checking &&
              !locked &&
              setCode((c) => {
                setError(null)
                return c.length < LENGTH ? c + d : c
              })
            }
            onDelete={() => setCode((c) => c.slice(0, -1))}
          />
        </div>
      </div>
    </div>
  )
}
