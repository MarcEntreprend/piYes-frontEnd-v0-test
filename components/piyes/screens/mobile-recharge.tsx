// components/piyes/screens/mobile-recharge.tsx

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Smartphone, Check, Landmark, AlertTriangle, Search, User, X } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { OperationResult } from '../operation-result'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { serviceProviders } from '@/lib/data/services'
import { linkedAccounts } from '@/lib/data/banks'
import { recordTransaction } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { mobileOperators } from '@/lib/data/international'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { contacts } from '@/lib/data/contacts'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function MobileRechargeScreen() {
  const { payload, push, back, reset } = useNav()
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
  const [showPicker, setShowPicker] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')
  const rechargeTimerRef = useRef<number | null>(null)
  useEffect(() => { return () => { if (rechargeTimerRef.current) clearTimeout(rechargeTimerRef.current) } }, [])

  const digits = phone.replace(/\D/g, '').slice(-8)
  const prefix = digits.slice(0, 2)

  // Détection automatique de l'opérateur par préfixe.
  const detected = useMemo(
    () => mobileOperators.find((o) => o.prefixes.includes(prefix)) ?? null,
    [prefix],
  )
  const mismatch = detected && detected.id !== provider.id
  const [mismatchConfirm, setMismatchConfirm] = useState(false)

  const value = Number(amount || '0')
  const source = linkedAccounts.find((a) => a.id === accountId)
  const insufficient = source?.balanceHTG != null && value > source.balanceHTG
  const canContinue =
    digits.length >= 8 && value > 0 && !!source && !insufficient && !processing

  const processRecharge = () => {
    setShowPin(false)
    setProcessing(true)
    rechargeTimerRef.current = window.setTimeout(() => {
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

  // ============================================================ RESULT (OperationResult partagé)
  if (receipt || failed) {
    return (
      <OperationResult
        status={failed ? 'failed' : 'success'}
        tone={failed ? undefined : 'success'}
        eyebrow={failed ? 'Rechaj echwe' : 'Rechaj siksè!'}
        amount={value}
        reason={failed ?? undefined}
        recipientName={!failed ? `${provider.name} · +509 ${digits}` : undefined}
        reference={!failed ? receipt ?? undefined : undefined}
        txId={!failed ? receiptTxId ?? undefined : undefined}
        onTimeout={() => reset('home')}
        onDone={() => (failed ? back() : reset('home'))}
        doneLabel={failed ? 'Retounen' : 'Fini'}
        onViewReceipt={
          !failed && receiptTxId
            ? () => push('receipt', { transactionId: receiptTxId! })
            : undefined
        }
        onRetry={failed ? () => setFailed(null) : undefined}
        secondaryAction={
          !failed
            ? {
                label: 'Fè yon lòt rechaj',
                onClick: () => {
                  setReceipt(null)
                  setAmount('')
                  setPhone('')
                },
              }
            : undefined
        }
      />
    )
  }

  // ============================================================ MAIN
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title={payload.title ?? 'Rechaj'} subtitle={provider.name} onBack={back} />

      <div className={cn('min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5', processing && 'pointer-events-none opacity-60')}>
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Phone + operator detection */}
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Nimewo telefòn
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold transition active:scale-95"
                >
                  <Search className="size-3" /> Chwazi kontak
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser.phone) setPhone(currentUser.phone)
                  }}
                  disabled={!currentUser.phone}
                  className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary transition active:scale-95 disabled:opacity-40"
                >
                  <User className="size-3" /> Pou mwen
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card p-3 shadow-sm">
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
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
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
          </section>

          {/* Payment source */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Peye ak
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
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
                      'flex min-w-36.25 shrink-0 flex-col items-start gap-0.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98]',
                      on ? 'border-primary bg-primary/6 shadow-sm' : 'border-border/70 bg-card hover:bg-secondary',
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
          </section>

          {/* Amount */}
          <section className="rounded-3xl bg-secondary/60 px-4 py-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Konbyen?
              </p>
              <div className="mt-2">
                <p
                  className={cn(
                    'text-5xl font-extrabold tabular-nums transition-colors',
                    value === 0 ? 'text-muted-foreground/40' : 'text-foreground',
                  )}
                >
                  {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
                  <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
                </p>
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {[50, 100, 250, 500].map((q) => (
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

      {/* Confirmation mismatch opérateur */}
      {mismatchConfirm && detected ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setMismatchConfirm(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl">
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

      {/* Contact picker — data/contacts.ts */}
      {showPicker ? (
        <div className="absolute inset-0 z-50 flex items-end">
          <button type="button" aria-label="Fèmen" onClick={() => setShowPicker(false)} className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
          <div className="relative max-h-[70%] w-full overflow-hidden rounded-t-[2rem] bg-card shadow-2xl">
            <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-input" />
            <div className="p-5">
              <h3 className="text-lg font-extrabold">Chwazi yon kontak</h3>
              <label className="mt-3 flex h-11 items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary">
                <Search className="size-4 text-muted-foreground" />
                <input
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Chèche non oswa tag…"
                  className="h-full w-full bg-transparent text-sm outline-none"
                />
              </label>
              <div className="mt-3 max-h-64 space-y-1 overflow-y-auto no-scrollbar">
                {contacts
                  .filter((c) => c.phone && (pickerQuery.trim() === '' || c.name.toLowerCase().includes(pickerQuery.toLowerCase()) || c.tag.toLowerCase().includes(pickerQuery.toLowerCase())))
                  .map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setPhone(c.phone)
                        setShowPicker(false)
                        setPickerQuery('')
                        setMismatchConfirm(false)
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-secondary active:bg-muted"
                    >
                      <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-bold">{c.initials}</span>
                      <span className="flex-1">
                        <span className="block text-sm font-bold leading-tight">{c.name}</span>
                        <span className="block text-xs text-muted-foreground">{c.tag} · {c.phone}</span>
                      </span>
                    </button>
                  ))}
                {contacts.filter((c) => c.phone && (pickerQuery.trim() === '' || c.name.toLowerCase().includes(pickerQuery.toLowerCase()) || c.tag.toLowerCase().includes(pickerQuery.toLowerCase()))).length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">Pa gen kontak.</p>
                ) : null}
              </div>
              <button type="button" onClick={() => setShowPicker(false)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-sm font-bold">
                <X className="size-4" /> Fèmen
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}