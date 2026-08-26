// components/piyes/screens/interbank-transfer.tsx

'use client'

import { useState } from 'react'
import { ArrowRightLeft, Check, Landmark, Wallet, RefreshCcw, ChevronDown } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { bankOptions, linkedAccounts } from '@/lib/data/banks'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { recordTransaction } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { calculateFees } from '@/lib/data/finance'
import { formatShortHTG } from '@/lib/format'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'

type Source =
  | { kind: 'wallet'; id: 'wallet'; name: string; sub: string; masked?: string }
  | { kind: 'bank'; id: string; name: string; sub: string; masked?: string }

const sources: Source[] = [
  {
    kind: 'wallet',
    id: 'wallet',
    name: 'Bous piYès',
    sub: formatShortHTG(currentUser.balanceHTG),
  },
  ...linkedAccounts
    .filter((a) => a.kind === 'bank')
    .map(
      (a): Source => ({
        kind: 'bank',
        id: a.id,
        name: a.name,
        sub: a.balanceHTG != null ? formatShortHTG(a.balanceHTG) : a.masked,
        masked: a.masked,
      }),
    ),
]

export function InterbankTransferScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()
  // Deep-links v0 : payload.bankId préselectionne la source, mode affiche le sens.
  const { payload } = useNav()
  const initialBank = linkedAccounts.find((a) => a.id === payload.bankId)

  const [sourceId, setSourceId] = useState(
    initialBank && initialBank.kind === 'bank' ? initialBank.id : 'wallet',
  )
  const [destId, setDestId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [step, setStep] = useState<'form' | 'review'>('form')
  const [showPin, setShowPin] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const source = sources.find((s) => s.id === sourceId) ?? sources[0]
  // Destination : banque externe (bankOptions) OU MonCash lié (port v0).
  const destBank = bankOptions.find((b) => b.id === destId)
  const destLinked = linkedAccounts.find((a) => a.id === destId && a.kind === 'moncash')
  const dest =
    destBank ?? (destLinked ? { name: destLinked.name, masked: destLinked.masked } : undefined)
  const value = Number(amount || '0')

  const { fee } =
    source.kind === 'wallet' ? calculateFees('interbank-out', value) : { fee: 0 }
  const total = value + fee
  const insufficient = source.kind === 'wallet' && total > currentUser.balanceHTG
  const sameAccount = source.kind === 'bank' && source.id === destId
  const canReview = !!dest && value > 0 && !insufficient && !sameAccount && step === 'form'

  const swap = () => {
    if (source.kind === 'bank' && destId) {
      const newSourceId = destId
      setDestId(source.id)
      setSourceId(newSourceId)
    } else if (destId) {
      setSourceId(destId)
      setDestId(null)
    }
  }

  const processTransfer = () => {
    setShowPin(false)
    setProcessing(true)
    setTimeout(() => {
      setProcessing(false)
      const failed = Math.random() < appConfig.mockFailureRates.interbank
      if (failed) {
        push('send-success', {
          outcome: 'failed',
          amount: value,
          reason: 'Bank destinasyon an reponn yon erè. Ou pa te debite.',
          txId: `IB-${Date.now().toString(36).toUpperCase()}`,
          note: note || 'Vireman bankè',
        })
        return
      }
      if (source.kind === 'wallet') {
        updateUserMock({ balanceHTG: currentUser.balanceHTG - total })
      }
      const tx = recordTransaction({
        id: `live_${Date.now()}`,
        type: 'send',
        status: 'completed',
        amountHTG: value,
        title: dest?.name ?? 'Bank',
        subtitle: note || 'Vireman bankè',
        method: 'bank',
        accountId: source.kind === 'bank' ? source.id : undefined,
        dateISO: appConfig.todayISO,
        reference: `PY-IB-${Math.floor(Math.random() * 9000 + 1000)}`,
      })
      push('send-success', {
        outcome: 'success',
        amount: value,
        transactionId: tx.id,
        authCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      })
    }, 1000)
  }

  // ============================================================ FORM
  if (step === 'form') {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader
          title="Vireman bankè"
          subtitle="Antre kont piYès ou ak yon bank"
          onBack={back}
        />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-5 pt-2">
            {/* Source */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Soti nan
              </p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {sources.map((s) => {
                  const on = sourceId === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSourceId(s.id)}
                      className={cn(
                        'flex min-w-36.25 shrink-0 flex-col items-start gap-0.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98]',
                        on
                          ? 'border-primary bg-primary/6 shadow-sm'
                          : 'border-border/70 bg-card hover:bg-secondary',
                      )}
                    >
                      <span className="flex items-center gap-1.5 text-[13px] font-bold leading-tight">
                        {s.kind === 'wallet' ? (
                          <Wallet className="size-3.5" />
                        ) : (
                          <Landmark className="size-3.5" />
                        )}
                        {s.name}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">{s.sub}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Swap */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={swap}
                aria-label="Envèrs"
                className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary transition-transform active:rotate-180 active:scale-90"
              >
                <RefreshCcw className="size-4.5" strokeWidth={2.2} />
              </button>
            </div>

            {/* Destination - Menu déroulant */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Vini nan
              </p>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all',
                    isDropdownOpen
                      ? 'border-primary bg-primary/6 shadow-sm'
                      : 'border-border/70 bg-card shadow-sm hover:bg-secondary',
                  )}
                >
                  <div className="flex items-center gap-3">
                    {dest ? (
                      <>
                        <span
                          className={cn(
                            'flex size-8 items-center justify-center rounded-full text-[10px] font-extrabold',
                            avatarBg[destBank?.logoColor ?? 'primary'] ??
                              avatarBg.primary,
                          )}
                        >
                          {destBank?.shortName ?? destLinked?.shortName ?? 'MC'}
                        </span>
                        <span className="font-bold">{dest.name}</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Chwazi yon bank</span>
                    )}
                  </div>
                  <ChevronDown
                    className={cn(
                      'size-5 text-muted-foreground transition-transform',
                      isDropdownOpen && 'rotate-180',
                    )}
                  />
                </button>

                {/* Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 max-h-48 overflow-y-auto rounded-2xl border border-border/70 bg-card p-1 shadow-xl animate-rise">
                    {/* MonCash lié — destination possible (port v0) */}
                    {linkedAccounts
                      .filter((a) => a.kind === 'moncash')
                      .map((a) => {
                        const selected = destId === a.id
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              setDestId(a.id)
                              setIsDropdownOpen(false)
                            }}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary',
                              selected && 'bg-primary/6',
                            )}
                          >
                            <span
                              className={cn(
                                'flex size-8 items-center justify-center rounded-full text-[10px] font-extrabold',
                                avatarBg[a.logoColor] ?? avatarBg.accent,
                              )}
                            >
                              MC
                            </span>
                            <span className="flex-1 font-medium">
                              {a.name}{' '}
                              <span className="text-xs text-muted-foreground">{a.masked}</span>
                            </span>
                            {selected && (
                              <Check className="size-4 text-primary" strokeWidth={3} />
                            )}
                          </button>
                        )
                      })}
                    {linkedAccounts.some((a) => a.kind === 'moncash') ? (
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        Bank yo
                      </p>
                    ) : null}
                    {bankOptions.map((b) => {
                      const selected = destId === b.id
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setDestId(b.id)
                            setIsDropdownOpen(false)
                          }}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary',
                            selected && 'bg-primary/6',
                          )}
                        >
                          <span
                            className={cn(
                              'flex size-8 items-center justify-center rounded-full text-[10px] font-extrabold',
                              avatarBg[b.logoColor] ?? avatarBg.primary,
                            )}
                          >
                            {b.shortName}
                          </span>
                          <span className="flex-1 font-medium">{b.name}</span>
                          {selected && (
                            <Check className="size-4 text-primary" strokeWidth={3} />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Note */}
            {dest && (
              <label className="flex min-h-12 items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
                <span className="text-sm font-medium text-muted-foreground">📝</span>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nòt (opsyonèl)"
                  className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
                />
              </label>
            )}

            {/* Amount */}
            <section className="rounded-3xl bg-secondary/60 px-4 py-6">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Konbyen?
                </p>
                <div className="mt-2">
                  <AmountInput
                    value={amount}
                    onChange={setAmount}
                    quickAmounts={[]}
                    onQuickAmount={(q) => setAmount(String(q))}
                    error={insufficient}
                    hint={
                      insufficient
                        ? `Balans sous la pa sifi (${formatShortHTG(currentUser.balanceHTG)})`
                        : undefined
                    }
                  />
                </div>

                {sameAccount && (
                  <p className="mt-2 text-sm font-semibold text-destructive">
                    Sous ak destinasyon pa ka menm.
                  </p>
                )}

                {value > 0 && source.kind === 'wallet' && (
                  <p className="mt-3 text-xs font-semibold text-muted-foreground">
                    + Frè 0,5 % : {formatShortHTG(fee)} · Total {formatShortHTG(total)}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {[5000, 10000, 25000, 50000].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setAmount(String(q))}
                      className={cn(
                        'rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95',
                        Number(amount) === q
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-card text-foreground shadow-sm ring-1 ring-border/70 hover:bg-muted',
                      )}
                    >
                      {new Intl.NumberFormat('fr-FR').format(q)}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Sticky action */}
        <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <PrimaryButton disabled={!canReview} onClick={() => setStep('review')}>
              <ArrowRightLeft className="size-5" strokeWidth={2.2} />
              Revize
            </PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================ REVIEW
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Vireman bankè"
        subtitle="Konfime tranzaksyon an"
        onBack={() => setStep('form')}
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm">
            <div className="flex items-center justify-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary">
                {source.kind === 'wallet' ? (
                  <Wallet className="size-5 text-primary" strokeWidth={2.2} />
                ) : (
                  <Landmark className="size-5 text-foreground" strokeWidth={2.2} />
                )}
              </span>
              <ArrowRightLeft className="size-4 text-muted-foreground" />
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-xs font-extrabold">
                {destBank?.shortName ?? destLinked?.shortName ?? 'MC'}
              </span>
            </div>
            <p className="mt-4 text-center text-3xl font-extrabold tabular-nums">
              {new Intl.NumberFormat('fr-FR').format(value)} HTG
            </p>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            <Row label="Sous" value={source.name} />
            {source.masked ? <Row label="Kont sous" value={source.masked} /> : null}
            <Row label="Destinasyon" value={dest?.name ?? '-'} />
            {destLinked ? (
              <Row label="Kont destinasyon" value={destLinked.masked} />
            ) : null}
            {note ? <Row label="Nòt" value={note} /> : null}
            <Row label="Frè" value={fee === 0 ? 'Zew' : formatShortHTG(fee)} />
            <Row label="Total debite" value={formatShortHTG(total)} bold />
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/6 p-4 text-primary">
            <p className="text-xs leading-relaxed font-medium">
              Vireman antre bank yo ka pran 1–2 jou ouvri. Ou pral wè yon tranzaksyon PENDING jiskaske li konfime.
            </p>
          </div>
        </div>
      </div>

      {/* Sticky action */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <PrimaryButton
            disabled={processing}
            onClick={() => {
              if (source.kind === 'wallet') setShowPin(true)
              else processTransfer()
            }}
          >
            {processing ? 'N ap voye…' : `Konfime ${formatShortHTG(value)}`}
          </PrimaryButton>
        </div>
      </div>

      {showPin ? (
        <SecurePinSheet
          sub={`Vireman ${formatShortHTG(value)} soti nan bous ou`}
          onSuccess={processTransfer}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      ) : null}
    </div>
  )
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className={cn('truncate text-right text-[15px] font-semibold', bold && 'text-primary')}>
        {value}
      </span>
    </div>
  )
}