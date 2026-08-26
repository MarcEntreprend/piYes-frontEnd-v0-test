// components\piyes\screens\send-success.tsx

'use client'

import { useEffect, useState } from 'react'
import { useNav } from '../navigation'
import { PrimaryButton } from '../primary-button'
import { Avatar } from '../avatar'
import { formatShortHTG } from '@/lib/format'
import { Check, Repeat, AlertCircle, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * OperationResult (v0) — succès ET échec, auto-redirection accueil 10 s.
 */
export function SendSuccessScreen() {
  const { payload, push, reset, back } = useNav()
  const failed = payload.outcome === 'failed'
  const success = !failed
  const contact = payload.contact
  const amount = payload.amount ?? 0
  const note = payload.note
  const [seconds, setSeconds] = useState(10)
  // Countdown en pause dès que l'utilisateur touche l'écran (lecture du resi).
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const i = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(i)
  }, [paused])

  useEffect(() => {
    if (seconds === 0) reset('home')
  }, [seconds, reset])

  return (
    <div
      onTouchStart={() => setPaused(true)}
      className={cn(
        'flex h-full flex-col',
        failed ? 'bg-destructive text-white' : 'bg-primary text-primary-foreground',
      )}
    >
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div
          className={cn(
            'animate-pop flex size-24 items-center justify-center rounded-full ring-1',
            failed
              ? 'bg-white/15 ring-white/25'
              : 'bg-primary-foreground/15 ring-primary-foreground/25',
          )}
        >
          <div
            className={cn(
              'flex size-16 items-center justify-center rounded-full',
              failed ? 'bg-white text-destructive' : 'bg-primary-foreground text-primary',
            )}
          >
            {failed ? (
              <AlertCircle className="size-9" strokeWidth={2.5} />
            ) : (
              <Check className="size-9" strokeWidth={3} />
            )}
          </div>
        </div>

        <p className={cn('mt-8 text-sm font-medium', failed ? 'text-white/80' : 'text-primary-foreground/70')}>
          {failed ? 'Tranzaksyon echwe' : 'Lajan an voye'}
        </p>
        <p className="mt-2 text-4xl font-extrabold tracking-tight tabular-nums">
          {formatShortHTG(amount)}
        </p>

        {failed && payload.reason ? (
          <p className="mt-4 max-w-64 text-pretty text-sm text-white/85">{payload.reason}</p>
        ) : null}

        {contact ? (
          <div
            className={cn(
              'mt-8 flex items-center gap-3 rounded-full py-2 pl-2 pr-5',
              failed ? 'bg-white/10' : 'bg-primary-foreground/10',
            )}
          >
            <Avatar
              initials={contact.initials}
              color={contact.avatarColor}
              src={contact.avatarUrl}
              size="sm"
            />
            <div className="text-left">
              <p className="text-sm font-semibold leading-tight">{contact.name}</p>
              <p className={cn('text-xs', failed ? 'text-white/60' : 'text-primary-foreground/60')}>
                {contact.tag}
              </p>
            </div>
          </div>
        ) : null}

        {payload.authCode ? (
          <p
            className={cn(
              'mt-5 rounded-full px-4 py-1.5 font-mono text-xs font-bold',
              failed ? 'bg-white/10' : 'bg-primary-foreground/10',
            )}
          >
            Kod otorizasyon · {payload.authCode}
          </p>
        ) : null}
        {payload.txId ? (
          <p className={cn('mt-2 font-mono text-[11px]', failed ? 'text-white/50' : 'text-primary-foreground/50')}>
            {payload.txId}
          </p>
        ) : null}

        {note && !failed ? (
          <p className="mt-5 max-w-60 text-pretty text-sm text-primary-foreground/70">
            {'"'}
            {note}
            {'"'}
          </p>
        ) : null}
      </div>

      <div className="px-6 pb-8">
        <p className={cn('mb-3 text-center text-xs font-semibold', failed ? 'text-white/60' : 'text-primary-foreground/60')}>
          {paused ? (
            'Countdown an pawze — pran tan ou.'
          ) : (
            <>
              Otomatikman lakay nan <span className="tabular-nums">{seconds}s</span>
            </>
          )}
        </p>
        <div className="mb-4 flex gap-3">
          {success && payload.transactionId ? (
            <button
              onClick={() => push('receipt', { transactionId: payload.transactionId })}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary-foreground/10 py-3 text-sm font-semibold transition active:scale-[0.97]',
                failed ? 'bg-white/10' : '',
              )}
            >
              <FileText className="size-4" />
              Wè resi
            </button>
          ) : null}
          <button
            onClick={failed ? back : () => push('send')}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition active:scale-[0.97]',
              failed ? 'bg-white/10' : 'bg-primary-foreground/10',
            )}
          >
            <Repeat className="size-4" />
            {failed ? 'Eseye ankò' : 'Voye ankò'}
          </button>
        </div>
        <PrimaryButton
          variant="onPrimary"
          onClick={() => reset('home')}
          className={failed ? 'bg-white text-destructive' : undefined}
        >
          {failed ? 'Retounen lakay' : 'Fini'}
        </PrimaryButton>
      </div>
    </div>
  )
}
