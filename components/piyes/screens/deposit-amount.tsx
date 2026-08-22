'use client'

import { useEffect, useState } from 'react'
import {
  Lock,
  Smartphone,
  Landmark,
  Check,
  ArrowDownToLine,
  RefreshCcw,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { linkedAccounts } from '@/lib/data/banks'
import { currentUser } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const PIN_LENGTH = 4

// Mock MonCash payloads — /transactions/moncash/*
const moncashOrderId = 'order_PY_88213'
const moncashTransactionId = 'MC.TX.7741029'
const moncashReference = 'PY-MC-99120'

export function DepositAmountScreen() {
  const { payload, push } = useNav()
  const account = linkedAccounts.find((a) => a.id === payload.accountId) ?? linkedAccounts[0]
  const isMoncash = account.kind === 'moncash'

  const [amount, setAmount] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [pin, setPin] = useState('')
  // MonCash flow: confirm → verify status → done
  const [stage, setStage] = useState<'amount' | 'confirm' | 'verify' | 'done'>('amount')
  const [checking, setChecking] = useState(false)
  const [statusResult, setStatusResult] = useState<'COMPLETED' | null>(null)

  const value = Number(amount || '0')
  const canContinue = value > 0

  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return
    const t = setTimeout(() => {
      setShowPin(false)
      setStage(isMoncash ? 'confirm' : 'done')
    }, 280)
    return () => clearTimeout(t)
  }, [pin, isMoncash])

  const checkStatus = () => {
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      setStatusResult('COMPLETED')
      setStage('done')
    }, 900)
  }

  // ------------------------------------------------------------- Success
  if (stage === 'done') {
    return (
      <div className="flex h-full flex-col">
        <StatusBar dark />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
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
              {formatShortHTG(currentUser.balanceHTG + value)}
            </span>
          </p>

          {isMoncash ? (
            <div className="mt-5 w-full rounded-2xl bg-card p-4 text-left ring-1 ring-border">
              <Row label="Transaction MonCash" value={moncashTransactionId} />
              <Row label="Referans" value={moncashReference} />
              <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-success">
                <Check className="size-3.5" /> Estati : COMPLETED (anti-reje verifye)
              </p>
            </div>
          ) : null}
        </div>

        <div className="space-y-3 px-6 pb-8">
          <PrimaryButton onClick={() => push('home')}>Fini</PrimaryButton>
        </div>
      </div>
    )
  }

  // --------------------------------------------------- MonCash confirm step
  if (stage === 'confirm') {
    return (
      <div className="flex h-full flex-col bg-muted/40">
        <StatusBar dark />
        <ScreenHeader title="Konfime depo MonCash" />

        <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
          <div className="mt-2 rounded-3xl bg-card p-6 ring-1 ring-border">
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

          <div className="mt-6 space-y-3">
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
    )
  }

  // -------------------------------------------------- MonCash verify status
  if (stage === 'verify') {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Verifye estati a" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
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
          <div className="pt-8">
            <PrimaryButton disabled={checking} onClick={checkStatus}>
              {checking ? 'N ap tcheke…' : 'Tcheke estati kounye a'}
            </PrimaryButton>
          </div>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------- Amount entry
  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Depozye konbyen?" />

      <div className="flex flex-1 flex-col px-6">
        {/* Source account */}
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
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
          <span className="rounded-full bg-success/12 px-2.5 py-1 text-xs font-semibold text-success">
            {isMoncash ? 'MonCash' : 'Bank'}
          </span>
        </div>

        {/* Amount */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <ArrowDownToLine className="size-6 text-success" />
          <p
            className={cn(
              'mt-2 text-5xl font-extrabold tabular-nums transition-colors',
              value === 0 ? 'text-muted-foreground/40' : 'text-foreground',
            )}
          >
            {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {appConfig.quickAmounts.map((q) => (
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
          <PrimaryButton disabled={!canContinue} onClick={() => setShowPin(true)}>
            Depoze {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
        </div>
      </div>

      {/* PIN confirmation sheet */}
      {showPin ? (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowPin(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <div className="flex flex-col items-center text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Lock className="size-6" strokeWidth={2.2} />
              </span>
              <h2 className="mt-3 text-lg font-extrabold">Antre kòd sekrè ou</h2>
              <p className="mt-1 text-sm text-muted-foreground">Pou konfime depozit la</p>
              <div className="mt-5 flex gap-4">
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'size-4 rounded-full transition-all duration-200',
                      i < pin.length ? 'scale-110 bg-primary' : 'bg-input',
                    )}
                  />
                ))}
              </div>
            </div>
            <Keypad
              className="mt-6"
              onKey={(d) => setPin((p) => (p.length < PIN_LENGTH ? p + d : p))}
              onDelete={() => setPin((p) => p.slice(0, -1))}
            />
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
