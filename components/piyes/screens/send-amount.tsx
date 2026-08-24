'use client'

import { useEffect, useState } from 'react'
import { Pencil, AlertTriangle, ShieldAlert } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { Keypad } from '../keypad'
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
    setTimeout(() => {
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
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Konbyen?" />

      <div className={cn('flex flex-1 flex-col px-6', processing && 'pointer-events-none opacity-60')}>
        {/* Recipient */}
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
          {resolution?.status === 'checking' ? (
            <>
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10">
                <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold leading-tight">N ap verifye destinatè a…</p>
                <p className="truncate text-sm text-muted-foreground">{inputContact?.tag}</p>
              </div>
            </>
          ) : (
            <>
              <Avatar initials={contact.initials} color={contact.avatarColor} src={contact.avatarUrl} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold leading-tight">{contact.name}</p>
                <p className="truncate text-sm text-muted-foreground">{contact.tag}</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-semibold',
                  isSelf ? 'bg-accent/12 text-accent' : 'bg-success/12 text-success',
                )}
              >
                piYès
              </span>
            </>
          )}
        </div>

        {isSelf ? (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-accent/10 p-3.5 text-xs font-semibold text-accent">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Se kont ou menm — ou pa ka voye lajan ba ou. Chwazi yon lòt destinatè.
          </p>
        ) : null}

        {/* Amount */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <p
            className={cn(
              'text-5xl font-extrabold tabular-nums transition-colors',
              value === 0 ? 'text-muted-foreground/40' : tooMuch ? 'text-destructive' : 'text-foreground',
            )}
          >
            {value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value)}
            <span className="ml-2 text-2xl font-bold text-muted-foreground">HTG</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {tooMuch
              ? `Balans sòs la pa sifi (${formatShortHTG(sourceBalance)})`
              : `Balans sous : ${formatShortHTG(sourceBalance)}`}
          </p>

          {/* Compte source */}
          <div className="no-scrollbar mt-4 flex w-full gap-2 overflow-x-auto">
            {[{ id: 'wallet', name: 'piYès', balance: currentUser.balanceHTG }, ...linkedAccounts.map((a) => ({ id: a.id, name: a.shortName, balance: a.balanceHTG ?? 0 }))].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSourceId(s.id)}
                className={cn(
                  'shrink-0 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all active:scale-95',
                  sourceId === s.id ? 'border-primary bg-primary/6 text-primary' : 'border-transparent bg-secondary text-muted-foreground',
                )}
              >
                {s.name} · {formatShortHTG(s.balance)}
              </button>
            ))}
          </div>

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

          {/* Note */}
          <label className="mt-5 flex w-full items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
            <Pencil className="size-4 text-muted-foreground" />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ajoute yon nòt (opsyonèl)"
              className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </label>

          {/* Frais / net */}
          {value > 0 && !tooMuch ? (
            <FeeSummary kind="transfer" amountHTG={value} className="mt-4 w-full" />
          ) : null}
        </div>

        <div className="pb-4 pt-3">
          <Keypad
            className="mb-3"
            onKey={(d) => setAmount((a) => (a.length < 7 ? (a === '0' ? d : a + d) : a))}
            onDelete={() => setAmount((a) => a.slice(0, -1))}
          />
          <PrimaryButton disabled={!canSend} onClick={() => setShowPin(true)}>
            {processing
              ? 'N ap voye…'
              : `Voye ${value > 0 ? formatShortHTG(value) : ''}`}
          </PrimaryButton>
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
