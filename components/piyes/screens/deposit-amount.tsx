// components/piyes/screens/deposit-amount.tsx

'use client'

import { useState } from 'react'
import {
  Smartphone,
  Landmark,
  Check,
  ArrowDownToLine,
  RefreshCcw,
  AlertTriangle
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { linkedAccounts } from '@/lib/data/banks'
import { recordTransaction } from '@/lib/data/transactions'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

// Mock MonCash payloads — /transactions/moncash/*
const moncashOrderId = 'order_PY_88213'
const moncashTransactionId = 'MC.TX.7741029'
const moncashReference = 'PY-MC-99120'

export function DepositAmountScreen() {
  const { payload, push, back } = useNav()
  const { showToast } = useToast()
  const account = linkedAccounts.find((a) => a.id === payload.accountId) ?? linkedAccounts[0]
  const isMoncash = account.kind === 'moncash'

  const [amount, setAmount] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [stage, setStage] = useState<'amount' | 'confirm' | 'verify' | 'done'>('amount')
  const [checking, setChecking] = useState(false)

  const value = Number(amount || '0')
  const canContinue = value > 0

  const [failed, setFailed] = useState<string | null>(null)
  const [txId, setTxId] = useState<string | null>(null)

  const completeDeposit = () => {
    const tx = recordTransaction({
      id: `live_${Date.now()}`,
      type: 'deposit',
      status: 'completed',
      amountHTG: value,
      title: account.name,
      subtitle: isMoncash ? 'Depo MonCash' : 'Depo banke',
      method: isMoncash ? 'moncash' : 'bank',
      accountId: account.id,
      dateISO: appConfig.todayISO,
      reference: isMoncash
        ? moncashReference
        : `PY-DP-${Math.floor(Math.random() * 9000 + 1000)}`,
    })
    updateUserMock({ balanceHTG: currentUser.balanceHTG + value })
    setTxId(tx.id)
    setStage('done')
  }

  const checkStatus = () => {
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      if (Math.random() < appConfig.mockFailureRates.transfer) {
        setFailed('Paiement MonCash pa konfime (anti-rejeu). Ou pa te kredite — eseye ankò.')
        return
      }
      completeDeposit()
    }, 900)
  }

  // ============================================================ SUCCESS
  if (stage === 'done') {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar dark />
        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center pt-12 text-center">
            <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-success text-white shadow-2xl">
              <Check className="size-12" strokeWidth={2.5} />
            </span>
            <h1 className="mt-6 text-3xl font-extrabold leading-tight">Depo siksè!</h1>
            <p className="mt-1 text-xl font-bold tabular-nums text-success">
              +{new Intl.NumberFormat('fr-FR').format(value)} HTG
            </p>
            <p className="mt-3 max-w-64 text-sm text-muted-foreground">
              Lajan an rive nan bous piYès ou. Balans nouvo:{' '}
              <span className="font-bold text-foreground">
                {formatShortHTG(currentUser.balanceHTG)}
              </span>
            </p>

            {isMoncash ? (
              <div className="mt-5 w-full rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm">
                <Row label="Transaction MonCash" value={moncashTransactionId} />
                <Row label="Referans" value={moncashReference} />
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-success">
                  <Check className="size-3.5" /> Estati : COMPLETED (anti-reje verifye)
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md space-y-3">
            {txId ? (
              <PrimaryButton onClick={() => push('receipt', { transactionId: txId })}>
                Wè resi a
              </PrimaryButton>
            ) : null}
            <PrimaryButton variant="secondary" onClick={() => push('home')}>
              Fini
            </PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================ MONCASH CONFIRM
  if (stage === 'confirm') {
    return (
      <div className="flex h-full min-h-0 flex-col bg-muted/40">
        <StatusBar dark />
        <ScreenHeader title="Konfime depo MonCash" onBack={() => setStage('amount')} />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-4 pt-2">
            <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b border-dashed border-border pb-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                  <Smartphone className="size-6" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="font-extrabold leading-tight">{account.name}</p>
                  <p className="text-sm text-muted-foreground">{account.masked}</p>
                </div>
              </div>
              <div className="pt-4">
                <Row label="Montan" value={`${new Intl.NumberFormat('fr-FR').format(value)} HTG`} />
                <Row label="orderId" value={moncashOrderId} mono />
                <Row label="transactionId" value={moncashTransactionId} mono />
              </div>
              <p className="mt-4 rounded-2xl bg-primary/6 p-3 text-xs leading-relaxed font-medium text-primary">
                N ap debi kont prefonde MonCash la epi kredi kont ledger ou — pwoteksyon anti-reje aktif.
              </p>
            </div>

            <div className="space-y-3">
              <PrimaryButton onClick={() => setStage('verify')}>
                <Check className="size-5" strokeWidth={2.5} />
                Konfime depo a
              </PrimaryButton>
              <button
                type="button"
                onClick={() => setStage('amount')}
                className="w-full py-2 text-center text-sm font-semibold text-muted-foreground hover:underline"
              >
                Anile
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================ MONCASH VERIFY
  if (stage === 'verify') {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader title="Verifye estati a" onBack={() => setStage('confirm')} />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center pt-12 text-center">
            <span
              className={cn(
                'flex size-16 items-center justify-center rounded-full',
                checking ? 'bg-secondary text-primary' : 'bg-primary/10 text-primary',
              )}
            >
              {checking ? (
                <RefreshCcw className="size-7 animate-spin" />
              ) : (
                <Smartphone className="size-7" strokeWidth={2} />
              )}
            </span>
            <p className="mt-4 max-w-60 text-sm text-muted-foreground">
              N ap tcheke payment lan sou MonCash (order-payment · transfer-status)…
            </p>
            <div className="pt-8 w-full">
              <PrimaryButton disabled={checking} onClick={checkStatus}>
                {checking ? 'N ap tcheke…' : 'Tcheke estati kounye a'}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================ AMOUNT ENTRY
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Depozye konbyen?" onBack={back} />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Source account */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Soti nan
            </p>
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <span
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-xl',
                  isMoncash ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary',
                )}
              >
                {isMoncash ? (
                  <Smartphone className="size-5" strokeWidth={2.2} />
                ) : (
                  <Landmark className="size-5" strokeWidth={2.2} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold leading-tight">{account.name}</p>
                <p className="truncate text-sm text-muted-foreground">{account.masked}</p>
              </div>
              <span className="shrink-0 rounded-full bg-success/12 px-2.5 py-1 text-xs font-semibold text-success">
                {isMoncash ? 'MonCash' : 'Bank'}
              </span>
            </div>
          </section>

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
                />
              </div>

              {/* Quick amounts */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {appConfig.quickAmounts.map((q) => (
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
          <PrimaryButton disabled={!canContinue} onClick={() => setShowPin(true)}>
            Depoze {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>

      {/* PIN confirmation sheet */}
      {showPin ? (
        <SecurePinSheet
          sub={`Pou konfime depozit ${formatShortHTG(value)}`}
          onSuccess={() => {
            setShowPin(false)
            if (isMoncash) {
              setStage('confirm')
            } else {
              updateUserMock({ balanceHTG: currentUser.balanceHTG + value })
              completeDeposit()
            }
          }}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      ) : null}

      {/* Échec dépôt */}
      {failed ? (
        <div className="absolute inset-0 z-[70] flex h-full flex-col bg-destructive text-white">
          <StatusBar dark />
          <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
            <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center pt-12 text-center">
              <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                <AlertTriangle className="size-11" strokeWidth={2.2} />
              </span>
              <h1 className="mt-6 text-2xl font-extrabold">Depo echwe</h1>
              <p className="mt-2 max-w-64 text-sm text-white/85">{failed}</p>
            </div>
          </div>
          <div className="shrink-0 border-t border-white/10 px-5 pb-4 pt-3">
            <div className="mx-auto max-w-md space-y-3">
              <PrimaryButton
                variant="onPrimary"
                className="bg-white text-destructive"
                onClick={() => setFailed(null)}
              >
                Eseye ankò
              </PrimaryButton>
              <button
                type="button"
                onClick={() => {
                  setFailed(null)
                  setStage('amount')
                }}
                className="w-full py-1 text-sm font-semibold text-white/80 hover:text-white"
              >
                Retounen
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className={cn('text-right text-sm font-semibold', mono && 'font-mono text-xs')}>
        {value}
      </span>
    </div>
  )
}