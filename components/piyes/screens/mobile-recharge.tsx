'use client'

import { useMemo, useState } from 'react'
import { Smartphone, Check, Landmark, AlertTriangle, RefreshCcw } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { serviceProviders } from '@/lib/data/services'
import { linkedAccounts } from '@/lib/data/banks'
import { recordTransaction } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { mobileOperators } from '@/lib/data/international'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function MobileRechargeScreen() {
  const { payload, push, back } = useNav()
  const { showToast } = useToast()
  const provider =
    serviceProviders.find((p) => p.id === payload.providerId) ?? serviceProviders[0]

  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState(linkedAccounts[0]?.id ?? '')
  const [showPin, setShowPin] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<string | null>(null)
  const [receiptTxId, setReceiptTxId] = useState<string | null>(null)

  const digits = phone.replace(/\D/g, '').slice(-8)
  const prefix = digits.slice(0, 2)

  // Détection automatique de l'opérateur par préfixe.
  const detected = useMemo(
    () => mobileOperators.find((o) => o.prefixes.includes(prefix)) ?? null,
    [prefix],
  )
  const mismatch = detected && detected.id !== provider.id
  // Confirmation explicite avant PIN quand l'opérateur ne correspond pas.
  const [mismatchConfirm, setMismatchConfirm] = useState(false)

  const value = Number(amount || '0')
  const source = linkedAccounts.find((a) => a.id === accountId)
  const insufficient = source?.balanceHTG != null && value > source.balanceHTG
  const canContinue =
    digits.length >= 8 && value > 0 && !!source && !insufficient && !processing

  // POST /transactions/recharge (mock).
  const processRecharge = () => {
    setShowPin(false)
    setProcessing(true)
    setTimeout(() => {
      setProcessing(false)
      if (Math.random() < appConfig.mockFailureRates.recharge) {
        setFailed('Rechaj la pa pase. Operatè a reponn yon erè — ou pa te debite.')
        return
      }
      updateUserMock({ balanceHTG: currentUser.balanceHTG - value })
      const ref = `PY-RC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
      const tx = recordTransaction({
        id: `live_${Date.now()}`,
        type: 'payment',
        status: 'completed',
        amountHTG: value,
        title: provider.name,
        subtitle: `Rechaj +509 ${digits}`,
        method: 'piyes',
        accountId,
        dateISO: appConfig.todayISO,
        reference: ref,
      })
      setReceiptTxId(tx.id)
      setReceipt(ref)
    }, 1000)
  }

  // ------------------------------------------------------ Receipt view
  if (receipt) {
    return (
      <div className="flex h-full flex-col bg-success text-success-foreground">
        <StatusBar dark />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
            <span className="flex size-16 items-center justify-center rounded-full bg-white text-success">
              <Check className="size-9" strokeWidth={3} />
            </span>
          </span>
          <p className="mt-8 text-sm font-medium text-white/80">Rechaj siksè!</p>
          <p className="mt-2 font-mono text-lg font-bold">{receipt}</p>
          <div className="mt-6 rounded-2xl bg-white/10 px-5 py-4 text-sm">
            <p className="font-semibold">{provider.name} · +509 {digits}</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums">{formatShortHTG(value)}</p>
          </div>
        </div>
        <div className="space-y-3 px-6 pb-8">
          <PrimaryButton
            variant="onPrimary"
            className="bg-white text-success"
            onClick={() => push('receipt', { transactionId: receiptTxId ?? '' })}
          >
            Wè resi a
          </PrimaryButton>
          <PrimaryButton variant="onPrimary" className="bg-white/15 !text-white ring-1 ring-white/25" onClick={() => push('home')}>
            Fini
          </PrimaryButton>
          <button
            type="button"
            onClick={() => {
              setReceipt(null)
              setAmount('')
              setPhone('')
            }}
            className="w-full py-1 text-center text-sm font-semibold text-white/80 hover:text-white"
          >
            Fè yon lòt rechaj
          </button>
        </div>
      </div>
    )
  }

  // ------------------------------------------------------- Failure view
  if (failed) {
    return (
      <div className="flex h-full flex-col bg-destructive text-white">
        <StatusBar dark />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
            <AlertTriangle className="size-11" strokeWidth={2.2} />
          </span>
          <h1 className="mt-6 text-2xl font-extrabold">Rechaj echwe</h1>
          <p className="mt-2 max-w-64 text-sm text-white/85">{failed}</p>
        </div>
        <div className="space-y-3 px-6 pb-8">
          <PrimaryButton
            variant="onPrimary"
            className="bg-white text-destructive"
            onClick={() => setFailed(null)}
          >
            <RefreshCcw className="size-4.5" /> Eseye ankò
          </PrimaryButton>
          <button type="button" onClick={() => back()} className="w-full py-1 text-sm font-semibold text-white/80">
            Retounen
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title={payload.title ?? 'Rechaj'} subtitle={provider.name} />

      <div className={cn('flex flex-1 flex-col px-6', processing && 'pointer-events-none opacity-60')}>
        {/* Phone + operator detection */}
        <div className="rounded-2xl bg-secondary p-3">
          <div className="flex items-center gap-3">
            <Smartphone className="size-5 shrink-0 text-muted-foreground" strokeWidth={2.2} />
            <input
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                setMismatchConfirm(false)
              }}
              inputMode="tel"
              placeholder="+509 xxxx xxxx"
              className="h-12 w-full bg-transparent text-base font-semibold outline-none placeholder:text-muted-foreground/70"
            />
          </div>
          {digits.length >= 2 ? (
            detected ? (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-card px-3 py-2">
                <p className="text-xs font-semibold text-muted-foreground">Operatè detekte</p>
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-primary">
                  <span
                    className={cn(
                      'size-2.5 rounded-full',
                      detected.colorToken === 'accent' ? 'bg-accent' : 'bg-chart-1',
                    )}
                  />
                  {detected.name}
                </p>
              </div>
            ) : (
              <p className="mt-2 px-1 text-xs font-semibold text-accent">
                Prefiks « {prefix} » pa rekonèt — verifye nimewo a.
              </p>
            )
          ) : null}
          {mismatch ? (
            <p className="mt-2 flex items-start gap-1.5 px-1 text-xs font-semibold text-accent">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" />
              Sa sanble yon nimewo {detected!.name}, men ou chwazi {provider.name}.
            </p>
          ) : null}
        </div>

        {/* Payment source */}
        <p className="mt-4 text-sm font-semibold text-muted-foreground">Peye ak</p>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {linkedAccounts.map((a) => {
            const on = accountId === a.id
            const disabled = a.balanceHTG != null && value > a.balanceHTG
            return (
              <button
                key={a.id}
                type="button"
                disabled={disabled}
                onClick={() => setAccountId(a.id)}
                className={cn(
                  'flex shrink-0 flex-col items-start gap-0.5 rounded-2xl border-2 p-3 text-left transition-all active:scale-95',
                  on ? 'border-primary bg-primary/6' : 'border-transparent bg-secondary',
                  disabled && 'opacity-40',
                )}
              >
                <span className="flex items-center gap-1.5 text-[13px] font-bold leading-tight">
                  {a.kind === 'moncash' ? (
                    <Smartphone className="size-3.5" />
                  ) : (
                    <Landmark className="size-3.5" />
                  )}
                  {a.shortName}
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    disabled ? 'text-destructive' : 'text-muted-foreground',
                  )}
                >
                  {a.balanceHTG != null
                    ? insufficient && on
                      ? `${formatShortHTG(a.balanceHTG)} — pa sifi`
                      : formatShortHTG(a.balanceHTG)
                    : a.masked}
                </span>
              </button>
            )
          })}
        </div>

        {/* Amount */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <p
            className={cn(
              'text-5xl font-extrabold tabular-nums transition-colors',
              value === 0 ? 'text-muted-foreground/40' : 'text-foreground',
            )}
          >
            {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {[50, 100, 250, 500].map((q) => (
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
            size="sm"
            className="mb-2"
            onKey={(d) => setAmount((a) => (a.length < 7 ? (a === '0' ? d : a + d) : a))}
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton
            disabled={!canContinue}
            onClick={() => {
              if (!detected) {
                showToast('Nimewo a pa valid — prefiks pa rekonèt.', 'error')
                return
              }
              if (mismatch && !mismatchConfirm) {
                setMismatchConfirm(true)
                return
              }
              setShowPin(true)
            }}
          >
            <Check className="size-5" strokeWidth={2.6} />
            {processing ? 'N ap trete…' : `Peiye ${value > 0 ? formatShortHTG(value) : ''}`}
          </PrimaryButton>
        </div>
      </div>

      {/* Confirmation mismatch opérateur (v0 : bloqué silencieusement) */}
      {mismatchConfirm && detected ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setMismatchConfirm(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-accent/12 text-accent">
                <AlertTriangle className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Operatè diferan?</h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                Nimewo a sanble yon nimewo{' '}
                <span className="font-bold text-foreground">{detected.name}</span>, men ou chwazi
                rechaj <span className="font-bold text-foreground">{provider.name}</span>. Rechaj la
                ka echwe.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  onClick={() => {
                    setMismatchConfirm(false)
                    setShowPin(true)
                  }}
                >
                  Kontinye kanmèm
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setMismatchConfirm(false)}>
                  Chanje nimewo a
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showPin ? (
        <SecurePinSheet
          sub={`Rechaj ${formatShortHTG(value)} sou +509 ${digits}`}
          onSuccess={processRecharge}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      ) : null}
    </div>
  )
}
