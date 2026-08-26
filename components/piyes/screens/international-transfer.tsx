// components/piyes/screens/international-transfer.tsx

'use client'

import { useMemo, useState } from 'react'
import { Globe, Check, ArrowRight, Search, Banknote, Landmark, Smartphone, X } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { intlCountries } from '@/lib/data/international'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { recordTransaction } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { calculateFees } from '@/lib/data/finance'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { IntlCountry } from '@/data'

const methods = [
  { id: 'bank', label: 'Depo bankè', icon: Landmark, info: 'Nimewo IBAN / kont bank destinasyon' },
  { id: 'cash', label: 'Reti kach', icon: Banknote, info: 'Point retrait — non konplè + peyi' },
  { id: 'mobile', label: 'Mobile money', icon: Smartphone, info: 'Nimewo telefòn moun k ap resevwa a' },
]

function formatCurrency(amount: number, currency: string) {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(amount)} ${currency}`
}

export function InternationalTransferScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()

  const [countryId, setCountryId] = useState('US')
  const [method, setMethod] = useState('bank')
  const [name, setName] = useState('')
  const [detail, setDetail] = useState('')
  const [message, setMessage] = useState('')
  const [amount, setAmount] = useState('')
  const [showCountries, setShowCountries] = useState(false)
  const [search, setSearch] = useState('')
  const [showReview, setShowReview] = useState(false)
  const [showPin, setShowPin] = useState(false)
  const [processing, setProcessing] = useState(false)

  type Beneficiary = { name: string; countryId: string; method: string; detail: string }
  const BEN_KEY = 'piyes-intl-beneficiaries'
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(BEN_KEY) ?? '[]') as Beneficiary[]
    } catch {
      return []
    }
  })

  const saveBeneficiary = (b: Beneficiary) => {
    setBeneficiaries((bs) => {
      const next = [b, ...bs.filter((x) => !(x.name === b.name && x.detail === b.detail))].slice(0, 4)
      try {
        localStorage.setItem(BEN_KEY, JSON.stringify(next))
      } catch {
        /* noop */
      }
      return next
    })
  }

  const country = intlCountries.find((c) => c.id === countryId) ?? intlCountries[0]
  const value = Number(amount || '0')
  const { fee } = calculateFees('international', value)
  const received = (value - fee) * country.ratePerHTG
  const insufficient = value > currentUser.balanceHTG
  const nameOk = name.trim().length >= 3
  // Port v0 : methodInfo (compte banque / numéro mobile / ville) obligatoire.
  const detailOk = detail.trim().length >= 4
  const canReview = nameOk && value > 0 && !insufficient && detailOk

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? intlCountries.filter((c) => c.name.toLowerCase().includes(q)) : intlCountries
  }, [search])

  const methodInfo = methods.find((m) => m.id === method)!

  const processTransfer = () => {
    setShowPin(false)
    setProcessing(true)
    setTimeout(() => {
      setProcessing(false)
      const failed = Math.random() < appConfig.mockFailureRates.international
      if (failed) {
        push('send-success', {
          outcome: 'failed',
          amount: value,
          reason: 'Sèvis entènasyonal la pa reponn. Ou pa te debite.',
          txId: `INTL-${Date.now().toString(36).toUpperCase()}`,
          note: `Vireman ${country.name} — ${methodInfo.label}`,
        })
        return
      }
      updateUserMock({ balanceHTG: currentUser.balanceHTG - value })
      saveBeneficiary({ name: name.trim(), countryId: country.id, method, detail: detail.trim() })
      const tx = recordTransaction({
        id: `live_${Date.now()}`,
        type: 'send',
        status: 'completed',
        amountHTG: value,
        title: name.trim(),
        subtitle: message.trim()
          ? `Vireman ${country.name} - ${methodInfo.label} · « ${message.trim()} »`
          : `Vireman ${country.name} - ${methodInfo.label}`,
        method: 'bank',
        dateISO: appConfig.todayISO,
        reference: `PY-INTL-${Math.floor(Math.random() * 9000 + 1000)}`,
        intl: true,
      })
      push('send-success', {
        outcome: 'success',
        amount: value,
        transactionId: tx.id,
        note: message.trim() || `Vireman ${country.name} - ${methodInfo.label}`,
        authCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      })
    }, 1100)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Vireman entènasyonal" subtitle="piYès International" onBack={back} />

      {showReview ? (
        /* ============================================================ REVIEW */
        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-4 pt-2">
            <div className="rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm">
              <p className="text-4xl">{country.flag}</p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {new Intl.NumberFormat('fr-FR').format(value)} HTG
              </p>
              <p className="mt-1 text-sm font-semibold text-primary">
                ≈ {formatCurrency(received, country.currency)} resevwa
              </p>
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
              <Row label="Benefisyè" value={name} />
              <Row label="Peyi" value={`${country.flag} ${country.name}`} />
              <Row label="Metòd" value={methodInfo.label} />
              {detail ? <Row label={methodInfo.info.split(' - ')[0]} value={detail} /> : null}
              {message.trim() ? <Row label="Mesaj" value={message.trim()} /> : null}
              <Row label="Frè (1 %)" value={formatShortHTG(fee)} />
              <Row label="Taux" value={`1 HTG = ${country.ratePerHTG} ${country.currency}`} />
              <Row label="Total debite" value={formatShortHTG(value)} bold />
            </div>

            <p className="rounded-2xl bg-primary/6 p-3.5 text-xs leading-relaxed font-medium text-primary">
              Livrezon estimasyon : 1 – 2 jou ouvri. Ou pral resevwa yon referans swivi.
            </p>

            <div className="space-y-3 pt-2">
              <PrimaryButton disabled={processing} onClick={() => setShowPin(true)}>
                {processing ? 'N ap voye…' : 'Konfime vireman an'}
              </PrimaryButton>
              <button
                type="button"
                onClick={() => setShowReview(false)}
                className="w-full py-2 text-center text-sm font-semibold text-muted-foreground hover:underline"
              >
                Modifye
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ============================================================ FORM */
        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-5 pt-2">
            {/* Bénéficiaires récents */}
            {beneficiaries.length > 0 && (
              <section>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Resan
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {beneficiaries.map((b) => (
                    <button
                      key={`${b.name}-${b.detail}`}
                      type="button"
                      onClick={() => {
                        setName(b.name)
                        setDetail(b.detail)
                        setMethod(b.method)
                        setCountryId(b.countryId)
                      }}
                      className="shrink-0 rounded-full border border-border/70 bg-card px-3.5 py-2 text-xs font-semibold shadow-sm transition hover:bg-secondary active:scale-95"
                    >
                      {b.name} · {b.countryId}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Country */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Peyi destinasyon
              </p>
              <button
                type="button"
                onClick={() => setShowCountries(true)}
                className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
              >
                <span className="text-3xl">{country.flag}</span>
                <span className="flex-1 font-bold">{country.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{country.currency}</span>
              </button>
            </section>

            {/* Method */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Metòd
              </p>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
                {methods.map((m) => {
                  const on = method === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold transition-all active:scale-95',
                        on
                          ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                          : 'text-muted-foreground hover:bg-muted',
                      )}
                    >
                      <m.icon className="size-4.5" strokeWidth={2.2} />
                      {m.label}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 px-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{methodInfo.label}</span> ·{' '}
                {methodInfo.info}
              </p>
            </section>

            {/* Fields */}
            <section>
              <Field
                label="Non moun k ap resevwa a"
                placeholder="Non konplè (min 3 karaktè)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </section>

            <section>
              <Field
                label={methodInfo.info.split(' - ')[0]}
                placeholder={method === 'bank' ? 'HT59 BXXX.' : method === 'mobile' ? '+1 .' : 'Vil, peyi'}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
              />
              {!detailOk && (name.trim().length > 0 || value > 0) ? (
                <p className="mt-1.5 px-1 text-xs font-semibold text-accent">
                  Enfòmasyon sa a obligatwa (min 4 karaktè).
                </p>
              ) : null}
            </section>

            {/* Message / note du transfert (port v0) */}
            <section>
              <label className="flex min-h-20 items-start gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                <span className="pt-0.5 text-sm">💬</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={2}
                  maxLength={140}
                  placeholder="Mesaj pou benefisyè a (opsyonèl)"
                  className="w-full resize-none bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
                />
              </label>
            </section>

            {/* Amount with AmountInput */}
            <section className="rounded-3xl bg-secondary/60 px-4 py-6">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Montan (HTG)
                </p>
                <div className="mt-2">
                  <AmountInput
                    value={amount}
                    onChange={setAmount}
                    quickAmounts={[]}
                    onQuickAmount={(q) => setAmount(String(q))}
                    error={insufficient}
                    hint={
                      value > 0
                        ? insufficient
                          ? `Balans pa sifi (${formatShortHTG(currentUser.balanceHTG)})`
                          : `Balans : ${formatShortHTG(currentUser.balanceHTG)}`
                        : ''
                    }
                  />
                </div>

                {/* Conversion preview */}
                {value > 0 && !insufficient && (
                  <div className="mt-4 rounded-2xl bg-card p-4 text-left shadow-sm ring-1 ring-border/70">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-muted-foreground">Frè (1 %)</span>
                      <span className="font-bold">{formatShortHTG(fee)}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-muted-foreground">Taux</span>
                      <span className="font-semibold">
                        1 HTG = {country.ratePerHTG} {country.currency}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-muted-foreground">Moun nan ap resevwa</span>
                      <span className="font-extrabold text-primary">
                        {formatCurrency(received, country.currency)}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                      Ta endikatif — li ka varye legereman selon moman an.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ============================================================ STICKY CTA */}
      {!showReview && (
        <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <PrimaryButton disabled={!canReview} onClick={() => setShowReview(true)}>
              <ArrowRight className="size-5" strokeWidth={2.2} />
              Revize {value > 0 ? `— ${formatShortHTG(value)}` : ''}
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* ============================================================ COUNTRY MODAL */}
      {showCountries && (
        <div className="absolute inset-0 z-50 flex items-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowCountries(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative flex max-h-[80%] w-full flex-col rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Chwazi peyi a</h2>
              <button
                type="button"
                onClick={() => setShowCountries(false)}
                aria-label="Fèmen"
                className="flex size-9 items-center justify-center rounded-full bg-secondary"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <label className="mt-3 flex items-center gap-2 rounded-2xl border border-input bg-background px-3 focus-within:border-primary">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Chèche yon peyi…"
                className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
              />
            </label>
            <div className="no-scrollbar mt-3 flex-1 overflow-y-auto">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCountryId(c.id)
                    setShowCountries(false)
                    setSearch('')
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-secondary"
                >
                  <span className="text-2xl">{c.flag}</span>
                  <span className="flex-1 font-semibold">{c.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    1 HTG = {c.ratePerHTG} {c.currency}
                  </span>
                  {countryId === c.id && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">Pa gen peyi ki koresponn.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {showPin && (
        <SecurePinSheet
          sub={`Vireman ${formatShortHTG(value)} pou ${country.name}`}
          onSuccess={processTransfer}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      )}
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