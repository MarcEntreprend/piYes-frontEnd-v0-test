// components/piyes/operation-result.tsx

'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Check, FileText, Repeat, Home } from 'lucide-react'
import { PrimaryButton } from './primary-button'
import { Avatar } from './avatar'
import { AutoScaleText } from './auto-scale-text'
import { formatShortHTG } from '@/lib/format'
import type { Contact } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * OperationResult (port v0) — écran de confirmation standardisé pour TOUTES
 * les opérations (send, depo, rechaj, retrè, mande lajan…).
 *
 * Succès ET échec · countdown 10 s auto-retour (pause au toucher) · actions.
 * Utilisé inline par les flux à état local, et via le route 'send-success'
 * pour les flux cross-cutting.
 */

export type OperationTone = 'primary' | 'success' | 'destructive'

const toneBg: Record<OperationTone, string> = {
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success text-success-foreground',
  destructive: 'bg-destructive text-white',
}

/** Couleurs "sur fond coloré" — blanc translucide dans tous les cas v1. */
const soft = 'bg-white/10'
const softRing = 'ring-1 ring-white/25'
const muted = 'text-white/70'
const faint = 'text-white/50'

export function OperationResult({
  status,
  tone,
  eyebrow,
  amount,
  amountSign = 'auto',
  reason,
  recipientName,
  contact,
  authCode,
  reference,
  txId,
  note,
  rows,
  seconds: initialSeconds = 10,
  onTimeout,
  onViewReceipt,
  onRetry,
  retryLabel,
  onDone,
  doneLabel = 'Fini',
  secondaryAction,
}: {
  status: 'success' | 'failed'
  /** Défaut : success → success ; failed → destructive */
  tone?: OperationTone
  /** Ligne au-dessus du montant (« Lajan an voye », « Depo siksè! »…) */
  eyebrow: string
  amount?: number
  /** '+' / '-' / auto (auto : '+' si succès dépôt-like, sinon brut) */
  amountSign?: '+' | '-' | 'none' | 'auto'
  reason?: string
  recipientName?: string
  contact?: Contact
  authCode?: string
  reference?: string
  txId?: string
  note?: string
  /** Lignes récap supplémentaires (ids MonCash, opérateur…) */
  rows?: { label: string; value: string; mono?: boolean }[]
  seconds?: number
  onTimeout?: () => void
  onViewReceipt?: () => void
  onRetry?: () => void
  retryLabel?: string
  onDone: () => void
  doneLabel?: string
  secondaryAction?: { label: string; onClick: () => void }
}) {
  const failed = status === 'failed'
  const resolvedTone: OperationTone = tone ?? (failed ? 'destructive' : 'success')
  const [seconds, setSeconds] = useState(initialSeconds)
  const [paused, setPaused] = useState(false)

  // Countdown en pause dès que l'utilisateur touche l'écran (lecture du resi).
  useEffect(() => {
    if (paused) return
    const i = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(i)
  }, [paused])

  useEffect(() => {
    if (seconds === 0) onTimeout?.()
  }, [seconds, onTimeout])

  const sign =
    amountSign === 'auto'
      ? undefined
      : amountSign === 'none'
        ? ''
        : amountSign

  return (
    <div
      onTouchStart={() => setPaused(true)}
      className={cn('flex h-full flex-col', toneBg[resolvedTone])}
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-8 text-center">
        <div
          className={cn(
            'animate-pop flex size-24 items-center justify-center rounded-full ring-1',
            softRing,
            soft,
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

        <p className={cn('mt-8 text-sm font-medium', muted)}>{eyebrow}</p>
        {amount !== undefined && amount !== null ? (
          <p className="mt-2 w-full max-w-full truncate text-4xl font-extrabold tracking-tight tabular-nums">
            <AutoScaleText maxFontSize={36} minFontSize={20}>
              {sign === '+' ? '+' : sign === '-' ? '-' : ''}
              {formatShortHTG(amount)}
            </AutoScaleText>
          </p>
        ) : null}

        {failed && reason ? (
          <p className="mt-4 max-w-64 text-pretty text-sm text-white/85">{reason}</p>
        ) : null}

        {/* Destinataire */}
        {contact ? (
          <RecipientChip
            initials={contact.initials}
            name={contact.name}
            tag={contact.tag}
            avatarUrl={contact.avatarUrl}
          />
        ) : recipientName ? (
          <RecipientChip initials={recipientName.slice(0, 2).toUpperCase()} name={recipientName} />
        ) : null}

        {(authCode || reference || txId) && (
          <div className={cn('mt-5 flex flex-col items-center gap-1.5')}>
            {authCode ? (
              <p className={cn('rounded-full px-4 py-1.5 font-mono text-xs font-bold', soft)}>
                Kod otorizasyon · {authCode}
              </p>
            ) : null}
            {reference && !authCode ? (
              <p className={cn('rounded-full px-4 py-1.5 font-mono text-xs font-bold', soft)}>
                Referans · {reference}
              </p>
            ) : null}
            {txId ? (
              <p className={cn('font-mono text-[11px]', faint)}>{txId}</p>
            ) : null}
          </div>
        )}

        {/* Lignes récap supplémentaires */}
        {rows && rows.length > 0 ? (
          <div className={cn('mt-6 w-full max-w-sm space-y-2.5 rounded-2xl p-4 text-left', soft)}>
            {rows.map((r, i) => (
              <div key={`${r.label}-${i}`} className="flex items-center justify-between gap-4">
                <span className={cn('text-xs font-semibold uppercase tracking-wide', muted)}>
                  {r.label}
                </span>
                <span
                  className={cn(
                    'text-right text-sm font-bold',
                    r.mono && 'font-mono text-xs',
                  )}
                >
                  {r.value}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {note && !failed ? (
          <p className={cn('mt-5 max-w-60 text-pretty text-sm', muted)}>
            {'"'}
            {note}
            {'"'}
          </p>
        ) : null}
      </div>

      <div className="px-6 pb-8">
        <p className={cn('mb-3 text-center text-xs font-semibold', muted)}>
          {paused ? (
            'Countdown an pawze — pran tan ou.'
          ) : (
            <>
              Otomatikman lakay nan <span className="tabular-nums">{seconds}s</span>
            </>
          )}
        </p>
        <div className="mb-4 flex gap-3">
          {!failed && onViewReceipt ? (
            <button
              onClick={onViewReceipt}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition active:scale-[0.97]',
                soft,
              )}
            >
              <FileText className="size-4" />
              Wè resi
            </button>
          ) : null}
          {onRetry ? (
            <button
              onClick={onRetry}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition active:scale-[0.97]',
                soft,
              )}
            >
              <Repeat className="size-4" />
              {retryLabel ?? 'Eseye ankò'}
            </button>
          ) : null}
          {secondaryAction ? (
            <button
              onClick={secondaryAction.onClick}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition active:scale-[0.97]',
                soft,
              )}
            >
              {secondaryAction.label}
            </button>
          ) : null}
        </div>
        <PrimaryButton
          variant="onPrimary"
          onClick={onDone}
          className={failed ? 'bg-white text-destructive' : undefined}
        >
          <Home className="size-4.5" />
          {failed ? 'Retounen lakay' : doneLabel}
        </PrimaryButton>
      </div>
    </div>
  )
}

function RecipientChip({
  initials,
  name,
  tag,
  avatarUrl,
}: {
  initials: string
  name: string
  tag?: string
  avatarUrl?: string
}) {
  return (
    <div className={cn('mt-8 flex items-center gap-3 rounded-full py-2 pl-2 pr-5', soft)}>
      <Avatar initials={initials} color="primary" src={avatarUrl} size="sm" />
      <div className="text-left">
        <p className="text-sm font-semibold leading-tight">{name}</p>
        {tag ? <p className={cn('text-xs', muted)}>{tag}</p> : null}
      </div>
    </div>
  )
}
