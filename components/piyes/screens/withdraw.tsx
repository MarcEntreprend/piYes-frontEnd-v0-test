'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Landmark,
  ArrowUpFromLine,
  Check,
  Store,
  Landmark as AtmIcon,
  Clock,
  QrCode,
  Copy,
  AlertTriangle,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { FeeSummary } from '../fee-summary'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { withdrawAgents } from '@/lib/data/banks'
import { currentUser, updateUserMock } from '@/lib/data/user'
import type { WithdrawAgent } from '@/data'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const CODE_TTL_SECONDS = 90

function genCode() {
  return `PY-WD-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

export function WithdrawScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()

  const [step, setStep] = useState<'amount' | 'agent' | 'code'>('amount')
  const [amount, setAmount] = useState('')
  const [agent, setAgent] = useState<WithdrawAgent | null>(null)
  const [showPin, setShowPin] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(CODE_TTL_SECONDS)
  const [copied, setCopied] = useState(false)
  const [showCancel, setShowCancel] = useState(false)

  const value = Number(amount || '0')
  const insufficient = value + 25 > currentUser.balanceHTG
  const canContinue = value > 0 && !insufficient

  // Countdown du code de retrait.
  useEffect(() => {
    if (step !== 'code' || !code) return
    if (secondsLeft <= 0) return
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [step, secondsLeft, code])

  const expired = step === 'code' && secondsLeft <= 0
  const mmss = useMemo(
    () => `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`,
    [secondsLeft],
  )

  // POST /transactions/withdraw (mock) — débit immédiat à la confirmation.
  const confirmWithdraw = () => {
    setShowPin(false)
    setCode(genCode())
    setSecondsLeft(CODE_TTL_SECONDS)
    updateUserMock({ balanceHTG: currentUser.balanceHTG - value - 25 })
    showToast('Kòd retri a kreye!', 'success')
  }

  const copyCode = () => {
    try {
      void navigator.clipboard?.writeText(code ?? '')
    } catch {
      /* noop */
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  // ------------------------------------------------------------- Amount
  if (step === 'amount') {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Retire kach" subtitle="Nan yon ajan oswa ATM piYès" />

        <div className="flex flex-1 flex-col px-6">
          <p className="text-sm font-semibold text-muted-foreground">Konbyen?</p>
          <div className="flex flex-1 flex-col items-center justify-center">
            <p
              className={cn(
                'text-5xl font-extrabold tabular-nums transition-colors',
                value === 0 ? 'text-muted-foreground/40' : insufficient ? 'text-destructive' : 'text-foreground',
              )}
            >
              {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
              <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {insufficient && value > 0
                ? 'Balans ou pa sifi (25 HTG frè enkliz)'
                : `Balans: ${formatShortHTG(currentUser.balanceHTG)}`}
            </p>

            <FeeSummary
              kind="withdraw"
              amountHTG={value}
              className="mt-4 w-full"
              hint="Frè fiks 25 HTG chak retri."
            />

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {[1000, 2500, 5000, 10000].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAmount(String(q))}
                  className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted active:scale-95"
                >
                  {new Intl.NumberFormat('fr-FR').format(q)}
                </button>
              ))}
            </div>
          </div>

          <div className="pb-4">
            <Keypad
              className="mb-3"
              onKey={(d) => setAmount((a) => (a.length < 7 ? (a === '0' ? d : a + d) : a))}
              onDelete={() => setAmount((a) => a.slice(0, -1))}
            />
            <PrimaryButton
              disabled={!canContinue}
              onClick={() => setStep('agent')}
            >
              <ArrowUpFromLine className="size-5" strokeWidth={2.2} />
              Kontinye {value > 0 ? `— ${formatShortHTG(value)}` : ''}
            </PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------- Agent
  if (step === 'agent') {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Chwazi yon pwen retri" onBack={() => setStep('amount')} />

        <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
          <p className="text-sm text-muted-foreground">
            Kote ou pral pran lajan an? Prezante kòd ou bay ajan an oswa scanne l nan ATM.
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            {withdrawAgents.map((a) => {
              const Icon = a.kind === 'agency' ? Store : AtmIcon
              return (
                <button
                  key={a.id}
                  type="button"
                  disabled={!a.open}
                  onClick={() => {
                    setAgent(a)
                    setShowPin(true)
                  }}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition',
                    a.open ? 'bg-card ring-border active:scale-[0.98]' : 'opacity-50 ring-border',
                  )}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold leading-tight">{a.name}</span>
                    <span className="mt-0.5 block text-xs font-medium text-muted-foreground">
                      {a.kind === 'agency' ? 'Ajan' : 'ATM'} · {String(a.distanceKm).replace('.', ',')} km
                    </span>
                  </span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold',
                      a.open ? 'bg-success/12 text-success' : 'bg-destructive/12 text-destructive',
                    )}
                  >
                    {a.open ? 'Louvri' : 'Fèmen'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {showPin && agent ? (
          <SecurePinSheet
            sub={`Reti ${formatShortHTG(value)} chez ${agent.name.split('—')[0].trim()}`}
            onSuccess={confirmWithdraw}
            onClose={() => setShowPin(false)}
            onError={(m) => showToast(m, 'error')}
          />
        ) : null}
      </div>
    )
  }

  // ---------------------------------------------------------- Code view
  return (
    <div className="flex h-full flex-col">
      <StatusBar dark />
      <ScreenHeader title="Kòd retri ou" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="relative mt-2 overflow-hidden rounded-3xl bg-primary p-6 text-center text-primary-foreground shadow-xl shadow-primary/25">
          <p className="text-sm font-medium text-primary-foreground/70">Prezante kòd sa a</p>
          <p className="mt-2 font-mono text-3xl font-extrabold tracking-[0.15em]">{code}</p>

          {/* Timer */}
          <div
            className={cn(
              'mx-auto mt-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold tabular-nums',
              expired ? 'bg-white/20' : secondsLeft < 15 ? 'animate-pulse bg-white/25' : 'bg-white/12',
            )}
          >
            <Clock className="size-4" />
            {expired ? 'Ekspire' : mmss}
          </div>

          {/* QR */}
          <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3">
            <QRCodeSVG
              value={JSON.stringify({ type: 'withdraw', code, amount: value })}
              size={132}
              fgColor="#1e2430"
              level="M"
            />
          </div>

          {/* Expired overlay */}
          {expired ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-neutral-900/70 backdrop-blur-[3px]">
              <AlertTriangle className="size-8" />
              <p className="max-w-56 text-sm font-semibold">
                Kòd la ekspire. Balans ou pa p chanje jiskaske ou rejenerere.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCode(genCode())
                  setSecondsLeft(CODE_TTL_SECONDS)
                }}
                className="rounded-full bg-white px-5 py-2 text-sm font-bold text-primary"
              >
                Rejenerere kòd la
              </button>
            </div>
          ) : null}
        </div>

        {/* Instructions */}
        <div className="mt-4 rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-sm leading-relaxed">
            Pòte kòd la bay <span className="font-bold">{agent?.name}</span> epi di montan an —{' '}
            <span className="font-bold">{formatShortHTG(value)}</span>. Lajan an soti nan bous ou touswit.
          </p>
          <button
            type="button"
            onClick={copyCode}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-secondary py-2.5 text-xs font-bold transition active:scale-[0.98]"
          >
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            {copied ? 'Kopye!' : 'Kopye kòd la'}
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <PrimaryButton disabled={expired} onClick={() => push('home')}>
            <Check className="size-5" strokeWidth={2.5} />
            Mwen resevwa lajan an
          </PrimaryButton>
          <button
            type="button"
            onClick={() => setShowCancel(true)}
            className="w-full py-2 text-center text-sm font-semibold text-destructive hover:underline"
          >
            Anile retrè a
          </button>
        </div>
      </div>

      {/* Cancel confirm */}
      {showCancel ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowCancel(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-accent/12 text-accent">
                <QrCode className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Anile kòd retri a?</h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                Balans ou ap retounen touswit; kòd la pa p mache ankò.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  variant="secondary"
                  onClick={() => {
                    // Remboursement mock (annulation avant usage).
                    updateUserMock({ balanceHTG: currentUser.balanceHTG + value + 25 })
                    back()
                  }}
                >
                  Wi, anile
                </PrimaryButton>
                <PrimaryButton onClick={() => setShowCancel(false)}>Rete</PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
