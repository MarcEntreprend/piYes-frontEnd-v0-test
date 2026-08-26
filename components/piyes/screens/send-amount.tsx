// components\piyes\screens\send-amount.tsx

'use client'

import { useEffect, useRef, useState } from 'react'
import { Pencil, AlertTriangle, ShieldAlert } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { FeeSummary } from '../fee-summary'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { currentUser, updateUserMock } from '@/lib/data/user'
import { recordTransaction } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { linkedAccounts, debitLinkedAccount } from '@/lib/data/banks'
import { resolveRecipient, type RecipientResolution } from '@/lib/data/finance'
import { normalizeText } from '@/lib/search-utils'
import { MOCK_ALWAYS_FAIL_TAG } from '@/data'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Contact } from '@/lib/types'

const fallbackContact: Contact = {
  id: 'self',
  name: appConfig.fallbackContactName,
  tag: currentUser.tag,
  phone: currentUser.phone,
  initials: appConfig.fallbackContactInitials,
  avatarColor: 'primary',
  favorite: false,
}

export function SendAmountScreen() {
  const { payload, push, back } = useNav()
  const { showToast } = useToast()
  const inputContact = payload.contact

  // Résolution destinataire (tags/contacts issus de liens, IA, saisie libre).
  const [resolution, setResolution] = useState<RecipientResolution | null>(
    inputContact && !['ai_', 'link_'].some((p) => inputContact.id.startsWith(p))
      ? { status: 'ok', contact: inputContact }
      : null,
  )

  useEffect(() => {
    if (!inputContact || resolution) return
    let cancelled = false
    setResolution({ status: 'checking' })
    void resolveRecipient(inputContact.tag.replace('@', '')).then((r) => {
      if (cancelled) return
      // Le contact résolu remplace le pseudo-contact.
      if (r.status === 'ok') setResolution({ status: 'ok', contact: r.contact })
      else setResolution(r)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const contact =
    resolution?.status === 'ok' ? resolution.contact : inputContact ?? fallbackContact
  const isSelf = resolution?.status === 'self'
  const notFound = resolution?.status === 'not_found'

  const [amount, setAmount] = useState(payload.amount && payload.amount > 0 ? String(payload.amount) : '')
  const [note, setNote] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [processing, setProcessing] = useState(false)
  const timerRef = useRef<number | null>(null)
  useEffect(() => { return () => { if (timerRef.current) clearTimeout(timerRef.current) } }, [])
  // Choix du compte source (v0 manquant) — bous piYès ou comptes liés.
  const [sourceId, setSourceId] = useState('wallet')

  const value = Number(amount || '0')
  const sourceBalance =
    sourceId === 'wallet'
      ? currentUser.balanceHTG
      : (linkedAccounts.find((a) => a.id === sourceId)?.balanceHTG ?? 0)
  const tooMuch = value > sourceBalance
  const canSend = value > 0 && !tooMuch && resolution?.status === 'ok' && !processing

  // PIN vérifié → traitement simulé → succès ou échec (OperationResult).
  const processTransfer = () => {
    setShowPin(false)
    setProcessing(true)
    // Confirmation haptique pour les gros montants (seuil 10 000 HTG).
    if (value >= 10000 && navigator.vibrate) navigator.vibrate(60)
    timerRef.current = window.setTimeout(() => {
      setProcessing(false)
      // Cible de test déterministe (voir /data/contacts.ts) :
      // tout envoi vers @steevens échoue toujours.
      const forcedFail =
        normalizeText(contact.tag) === normalizeText(MOCK_ALWAYS_FAIL_TAG)
      // Taux d'échec simulé — source unique /data (config.mockFailureRates).
      const failed =
        forcedFail || Math.random() < appConfig.mockFailureRates.transfer
      if (failed) {
        push('send-success', {
          outcome: 'failed',
          amount: value,
          contact,
          note,
          reason: 'Ledger la refize tranzaksyon an. Eseye ankò.',
          txId: `TX-${Date.now().toString(36).toUpperCase()}`,
        })
        return
      }
      const authCode = Math.random().toString(36).slice(2, 8).toUpperCase()
      const tx = recordTransaction({
        id: `live_${Date.now()}`,
        type: 'send',
        status: 'completed',
        amountHTG: value,
        title: contact.name,
        subtitle: note || 'Ou voye lajan',
        counterpartyTag: contact.tag,
        method: 'piyes',
        dateISO: appConfig.todayISO,
        reference: `PY-${authCode}`,
      })
      if (sourceId === 'wallet') {
        updateUserMock({ balanceHTG: currentUser.balanceHTG - value })
      } else {
        debitLinkedAccount(sourceId, value)
      }
      push('send-success', {
        outcome: 'success',
        amount: value,
        contact,
        note,
        transactionId: tx.id,
        authCode,
      })
      showToast('Lajan an voye!', 'success')
    }, 900)
  }

  if (notFound) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Voye lajan" onBack={back} />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-8" strokeWidth={2} />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">Destinatè pa jwenn</h1>
          <p className="mt-1 max-w-64 text-sm text-muted-foreground">
            Pa gen kont piYès pou «{' '}
            <span className="font-semibold">{inputContact?.tag}</span> ». Tcheke tag la e eseye ankò.
          </p>
          <PrimaryButton variant="secondary" className="mt-6" onClick={back}>
            Retounen
          </PrimaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Voye lajan" onBack={back} />

      <div className={cn('flex min-h-0 flex-1 flex-col', processing && 'pointer-events-none opacity-60')}>
        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-5 pt-2">
            {/* Recipient */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Pou
              </p>

              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm">
                {resolution?.status === 'checking' ? (
                  <>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold leading-tight">
                        N ap verifye destinatè a…
                      </p>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {inputContact?.tag}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Avatar
                      initials={contact.initials}
                      color={contact.avatarColor}
                      src={contact.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold leading-tight">
                        {contact.name}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {contact.tag}
                      </p>
                    </div>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                      <span className="text-lg leading-none">›</span>
                    </span>
                  </>
                )}
              </div>

              {isSelf ? (
                <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-accent/10 px-3.5 py-3 text-xs font-semibold text-accent">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  Se kont ou menm — ou pa ka voye lajan ba ou. Chwazi yon lòt destinatè.
                </p>
              ) : null}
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
                    locked={payload.lockedAmount}
                    quickAmounts={[]}
                    onQuickAmount={(q) => setAmount(String(q))}
                    error={tooMuch}
                    hint={
                      tooMuch
                        ? `Balans sous la pa sifi (${formatShortHTG(sourceBalance)})`
                        : `Balans sous : ${formatShortHTG(sourceBalance)}`
                    }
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

            {/* Source account */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Depi
              </p>

              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'wallet', name: 'piYès', balance: currentUser.balanceHTG },
                  ...linkedAccounts.map((a) => ({
                    id: a.id,
                    name: a.shortName,
                    balance: a.balanceHTG ?? 0,
                  })),
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceId(s.id)}
                    className={cn(
                      'flex min-w-36.25 shrink-0 items-center gap-2.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98]',
                      sourceId === s.id
                        ? 'border-primary bg-primary/6 shadow-sm'
                        : 'border-border/70 bg-card hover:bg-secondary',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                        sourceId === s.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground',
                      )}
                    >
                      {s.id === 'wallet' ? '₲' : '₿'}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{s.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {formatShortHTG(s.balance)}
                      </span>
                    </span>
                    {sourceId === s.id ? (
                      <span className="ml-auto size-2 shrink-0 rounded-full bg-primary" />
                    ) : null}
                  </button>
                ))}
              </div>
            </section>

            {/* Note */}
            <label className="flex min-h-12 items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
              <Pencil className="size-4 shrink-0 text-muted-foreground" />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ajoute yon nòt (opsyonèl)"
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
              />
            </label>

            {/* Summary */}
            {value > 0 && !tooMuch ? (
              <FeeSummary kind="transfer" amountHTG={value} className="w-full" />
            ) : null}
          </div>
        </div>

        {/* Sticky action */}
        <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <PrimaryButton disabled={!canSend} onClick={() => setShowPin(true)}>
              {processing
                ? 'N ap voye…'
                : `Voye ${value > 0 ? formatShortHTG(value) : ''}`}
            </PrimaryButton>
          </div>
        </div>
      </div>

      {showPin ? (
        <SecurePinSheet
          sub={`Pou konfime voye ${formatShortHTG(value)}`}
          onSuccess={processTransfer}
          onClose={() => setShowPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      ) : null}
    </div>
  )
}