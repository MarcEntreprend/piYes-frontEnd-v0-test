'use client'

import { useEffect, useRef, useState } from 'react'
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Trash2,
  Mail,
  Phone,
  AtSign,
  Shuffle,
  BadgeCheck,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Send as SendIcon,
  AlertTriangle,
  X,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { PasteLinkSheet } from '../paste-link-sheet'
import { useToast } from '../toast'
import type { ScreenName } from '../navigation'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { AiSupportChat } from '../ai-support-chat'
import { useNav } from '../navigation'
import { copyText } from '@/lib/clipboard'
import { appConfig } from '@/lib/data/config'
import { secondaryKeys } from '@/lib/data/user'
import { parseAiMessage } from '@/lib/data/ai'
import type { Contact, ParsedTransaction, SecondaryKey } from '@/lib/types'
import { cn } from '@/lib/utils'

type KeyKind = 'email' | 'phone' | 'tag' | 'random'
type AiStep = 'idle' | 'processing' | 'reformulate' | 'confirm'

const kindMeta: Record<KeyKind, { label: string; icon: typeof Mail }> = {
  email: { label: 'Imèl', icon: Mail },
  phone: { label: 'Telefòn', icon: Phone },
  tag: { label: 'Tag @', icon: AtSign },
  random: { label: 'Alèatwa', icon: Shuffle },
}

function randomKey() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let out = ''
  for (let i = 0; i < 25; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

export function KeysManagementScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()
  const [pasteOpen, setPasteOpen] = useState(false)

  // ------------------------------------------------------- AI text flow
  const [message, setMessage] = useState('')
  const [aiStep, setAiStep] = useState<AiStep>('idle')
  const [parsed, setParsed] = useState<ParsedTransaction | null>(null)
  const [edited, setEdited] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [message])

  const interpret = async () => {
    if (!message.trim() || aiStep === 'processing') return
    setAiStep('processing')
    const result = await parseAiMessage(message)
    setParsed(result)
    if (result.type === 'error') {
      showToast(result.rephrased, 'error')
      setAiStep('idle')
    } else {
      setEdited(result.rephrased)
      setAiStep('reformulate')
    }
  }

  const finalConfirm = async () => {
    setAiStep('processing')
    const result = await parseAiMessage(edited)
    setParsed(result)
    setAiStep('confirm')
  }

  const navigateToAiResult = (data: ParsedTransaction) => {
    let contact: Contact | undefined
    if (data.contact) {
      contact = {
        id: `ai_${Date.now()}`,
        name: data.contact,
        tag: `@${data.contact.toLowerCase()}`,
        phone: '',
        initials: data.contact.slice(0, 2).toUpperCase(),
        avatarColor: 'primary',
        favorite: false,
      }
    }
    push(data.type === 'transfer' ? 'send-amount' : 'request-payment', {
      amount: data.amount,
      ...(contact ? { contact } : {}),
    })
  }

  const executeAi = () => {
    if (!parsed || parsed.type === 'error') return
    setMessage('')
    setAiStep('idle')
    setParsed(null)
    navigateToAiResult(parsed)
  }

  // --------------------------------------------------------- Leave guard
  const [showLeave, setShowLeave] = useState(false)
  const handleBack = () => {
    if (message.trim().length > 0 && aiStep === 'idle') setShowLeave(true)
    else back()
  }

  // ------------------------------------------------------------- My keys
  const [keys, setKeys] = useState<SecondaryKey[]>(secondaryKeys)
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [verifyTarget, setVerifyTarget] = useState<SecondaryKey | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SecondaryKey | null>(null)
  const [existsMsg, setExistsMsg] = useState<string | null>(null)

  // Add-key form
  const [kind, setKind] = useState<KeyKind>('email')
  const [emailValue, setEmailValue] = useState('')
  const [phoneValue, setPhoneValue] = useState('')
  const [tagValue, setTagValue] = useState('')
  const [randValue, setRandValue] = useState('')
  const [swipeX, setSwipeX] = useState<number | null>(null)

  const kinds = Object.keys(kindMeta) as KeyKind[]

  const resetForm = () => {
    setEmailValue('')
    setPhoneValue('')
    setTagValue('')
    setRandValue('')
  }

  // Tag availability — debounced 500 ms.
  const [tagUi, setTagUi] = useState<'free' | 'taken' | 'short' | null>(null)
  useEffect(() => {
    if (kind !== 'tag') return
    setTagUi(null)
    const t = setTimeout(() => {
      const v = tagValue.trim().toLowerCase()
      if (v.length < 4) return setTagUi('short')
      const taken = keys.some((k) => k.value.replace('@', '').toLowerCase() === v)
      setTagUi(taken ? 'taken' : 'free')
    }, 500)
    return () => clearTimeout(t)
  }, [tagValue, kind, keys])

  // Random key — generated on tab open + auto-regeneration every 5 s.
  useEffect(() => {
    if (kind !== 'random') return
    if (!randValue) setRandValue(randomKey())
    const i = setInterval(() => setRandValue(randomKey()), 5000)
    return () => clearInterval(i)
  }, [kind, randValue])

  const canSubmit =
    (kind === 'email' && emailValue.includes('@')) ||
    (kind === 'phone' && phoneValue.length >= 8) ||
    (kind === 'tag' && tagUi === 'free') ||
    (kind === 'random' && randValue.length > 0)

  const submitKey = () => {
    let value = ''
    if (kind === 'email') value = emailValue.trim()
    else if (kind === 'phone') value = `+509 ${phoneValue.slice(0, 4)} ${phoneValue.slice(4)}`
    else if (kind === 'tag') value = `@${tagValue.trim().toLowerCase()}`
    else value = randValue
    if (!value) return

    // Mock API errors — already existing key.
    const duplicate = keys.find((k) => k.value.toLowerCase() === value.toLowerCase())
    if (duplicate) {
      setExistsMsg(
        duplicate.isPrimary
          ? 'Kle sa a fè deja pati de kle prensipal ou.'
          : 'Kle sa a egziste deja nan kle segondè ou.',
      )
      return
    }

    const created: SecondaryKey = {
      id: `key_${Date.now()}`,
      type: kind,
      value,
      verified: false,
      isPrimary: false,
      createdAt: new Date().toISOString(),
    }
    setKeys((ks) => [...ks, created])
    setAddOpen(false)
    resetForm()
    setVerifyTarget(created) // non vérifiée → OTP immédiat
  }

  const copyKey = async (k: SecondaryKey) => {
    const ok = await copyText(k.value)
    if (!ok) return showToast('Kopi pa reyisi.', 'error')
    setCopiedKeyId(k.id)
    showToast('Kle a kopye!', 'success')
    setTimeout(() => setCopiedKeyId(null), 2000)
  }

  const [supportOpen, setSupportOpen] = useState(false)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kle peman"
        onBack={handleBack}
        right={
          <button
            type="button"
            onClick={() => setSupportOpen(true)}
            aria-label="Èd"
            className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
          >
            <HelpCircle className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      {/* ── Raccourcis d'action 3×3 (port v0 KeysManagement) ── */}
      <div className="no-scrollbar overflow-x-auto px-5 pt-4">
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'send', label: 'Voye', screen: 'send' as ScreenName },
              { key: 'intl', label: 'Entènasyonal', screen: 'international-providers' as ScreenName },
              { key: 'scan', label: 'Li QR', screen: 'scan' as ScreenName },
              { key: 'paste', label: 'Kole lyen', action: 'paste' as const },
              { key: 'receive', label: 'Resevwa', screen: 'my-qr-code' as ScreenName },
              { key: 'deposit', label: 'Depo', screen: 'deposit' as ScreenName },
              {
                key: 'voice',
                label: 'Vwa',
                action: 'voice' as const,
              },
              { key: 'plan', label: 'Planifye', screen: 'scheduler-create' as ScreenName },
              {
                key: 'proximity',
                label: 'Pwoksimite',
                action: 'proximity' as const,
              },
            ] as { key: string; label: string; screen?: ScreenName; action?: 'paste' | 'voice' | 'proximity' }[]
          ).map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => {
                if (a.screen) return push(a.screen)
                if (a.action === 'paste') return setPasteOpen(true)
                if (a.action === 'voice')
                  return showToast('Kòmand vwa — bientò disponib (demo).', 'info')
                showToast('N ap chèche itilizatè pre ou… (demo)', 'info')
              }}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-secondary py-3 transition hover:bg-primary/10 active:scale-95"
            >
              <span className="text-[11px] font-bold text-foreground">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Kle ou yo se fason lòt moun jwenn ou pou voye w lajan. Ekri yon tranzaksyon epi kite piYès fè rès la.
        </p>

        {/* --------------------------------------------- AI text flow */}
        <div className="mt-4">
          {aiStep === 'idle' || aiStep === 'processing' ? (
            <div className={cn('relative', aiStep === 'processing' && 'pointer-events-none opacity-50')}>
              <div className="flex items-end gap-3 rounded-3xl bg-card py-3 pl-5 pr-3 ring-1 ring-border focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  maxLength={120}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder='Egzanp : « Voye 500 goud bay Ronald »'
                  className="no-scrollbar min-h-6 flex-1 resize-none bg-transparent py-1.5 text-sm font-bold outline-none placeholder:text-muted-foreground/70"
                />
                <button
                  type="button"
                  onClick={interpret}
                  disabled={!message.trim()}
                  aria-label="Entèprete mesaj la"
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-full transition-all active:scale-90',
                    message.trim()
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                      : 'bg-secondary text-muted-foreground opacity-40',
                  )}
                >
                  {aiStep === 'processing' ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <SendIcon className="size-4.5" />
                  )}
                </button>
              </div>
              {message.length > 0 ? (
                <p className="mt-1 pr-2 text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                  {message.length}/120
                </p>
              ) : null}
            </div>
          ) : null}

          {aiStep === 'reformulate' ? (
            <div className="animate-rise space-y-3 rounded-[1.75rem] bg-card p-5 ring-2 ring-primary">
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" /> Konfime fraz la
              </p>
              <textarea
                autoFocus
                rows={2}
                value={edited}
                onChange={(e) => setEdited(e.target.value)}
                className="w-full resize-none rounded-2xl border border-input bg-background p-4 text-sm font-bold outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAiStep('idle')}
                  className="flex-1 rounded-xl border border-border bg-card py-3 text-xs font-bold text-muted-foreground transition active:scale-95"
                >
                  Anile
                </button>
                <button
                  type="button"
                  onClick={finalConfirm}
                  className="flex-[2] rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-95"
                >
                  Konfime
                </button>
              </div>
            </div>
          ) : null}

          {aiStep === 'confirm' && parsed && parsed.type !== 'error' ? (
            <div className="animate-rise relative overflow-hidden rounded-[1.75rem] bg-card p-6 ring-2 ring-success">
              <span className="absolute inset-x-0 top-0 h-2 bg-success" />
              <div className="text-center">
                <h3 className="text-xl font-extrabold tracking-tight">Tout bon?</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">Tcheke detay yo anvan kontinye.</p>
              </div>
              <div className="my-4 divide-y divide-border border-y border-border py-1">
                <ConfirmRow
                  label="Operasyon"
                  value={
                    <span className={cn('text-xs font-black uppercase tracking-widest', parsed.type === 'transfer' ? 'text-primary' : 'text-success')}>
                      {parsed.type === 'transfer' ? 'Voye' : 'Resevwa'}
                    </span>
                  }
                />
                <ConfirmRow
                  label="Montan"
                  value={
                    <span className="text-xl font-extrabold tabular-nums">
                      {new Intl.NumberFormat('fr-FR').format(parsed.amount ?? 0)} HTG
                    </span>
                  }
                />
                <ConfirmRow label="Kontak" value={<span className="font-bold">{parsed.contact ?? '—'}</span>} />
              </div>
              <PrimaryButton onClick={executeAi}>
                Kontinye vers {parsed.type === 'transfer' ? 'Transfè a' : 'Demann lan'}
                <ChevronRight className="size-4.5" />
              </PrimaryButton>
              <button
                type="button"
                onClick={() => setAiStep('reformulate')}
                className="mt-2 w-full py-2 text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                Modifye fraz la
              </button>
            </div>
          ) : null}
        </div>

        {/* ------------------------------------------------- My keys */}
        <section className="mt-8">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Mes kle yo</h2>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <Plus className="size-3.5" /> Ajoute
            </button>
          </div>

          <div className="divide-y divide-border">
            {keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between gap-2 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <KeyRound className="size-4.5" />
                    {k.verified && (k.type === 'email' || k.type === 'phone') ? (
                      <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-success text-white ring-2 ring-card">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs capitalize text-muted-foreground">{kindMeta[k.type].label}</p>
                      {!k.verified ? (
                        <button
                          type="button"
                          onClick={() => setVerifyTarget(k)}
                          className="rounded-full bg-accent/12 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-accent"
                        >
                          Pòko verifye
                        </button>
                      ) : null}
                      {k.isPrimary ? (
                        <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                          Prensipal
                        </span>
                      ) : null}
                    </div>
                    <p className="truncate text-sm font-bold tracking-wide">{k.value}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => copyKey(k)}
                    aria-label="Kopye kle a"
                    className="p-2 text-muted-foreground transition-all hover:text-primary active:scale-90"
                  >
                    {copiedKeyId === k.id ? <Check className="size-4.5 text-success" /> : <Copy className="size-4.5" />}
                  </button>
                  <button
                    type="button"
                    disabled={k.isPrimary}
                    onClick={() => !k.isPrimary && setDeleteTarget(k)}
                    aria-label="Efase kle a"
                    className={cn(
                      'p-2 transition-all active:scale-90',
                      k.isPrimary
                        ? 'cursor-not-allowed text-muted-foreground opacity-30'
                        : 'text-muted-foreground hover:text-destructive',
                    )}
                  >
                    <Trash2 className="size-4.5" />
                  </button>
                </div>
              </div>
            ))}
            {keys.length === 0 ? (
              <p className="py-8 text-center text-sm italic text-muted-foreground/60">Ou poko gen kle.</p>
            ) : null}
          </div>
        </section>

        <p className="mt-6 rounded-2xl bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
          Plis opsyon pou kle peman yo ap vini isit la nan pwochen vèsyon yo.
        </p>
      </div>

      {/* ---------------------------------------------------- Support chat */}
      {supportOpen ? <AiSupportChat context="Kle peman" onClose={() => setSupportOpen(false)} /> : null}

      {/* Coller un lien piYès (port v0 — réutilise le parser du scan) */}
      {pasteOpen ? <PasteLinkSheet onClose={() => setPasteOpen(false)} /> : null}

      {/* ------------------------------------------------------ Add key sheet */}
      {addOpen ? (
        <Overlay onClose={() => { setAddOpen(false); resetForm() }}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Nouvo kle</h2>
            <button
              type="button"
              onClick={() => { setAddOpen(false); resetForm() }}
              aria-label="Fèmen"
              className="flex size-9 items-center justify-center rounded-full bg-secondary"
            >
              <X className="size-4.5" />
            </button>
          </div>

          {/* Kind tabs + swipe */}
          <div
            onTouchStart={(e) => setSwipeX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (swipeX == null) return
              const dx = e.changedTouches[0].clientX - swipeX
              const i = kinds.indexOf(kind)
              if (dx < -50 && i < kinds.length - 1) setKind(kinds[i + 1])
              if (dx > 50 && i > 0) setKind(kinds[i - 1])
              setSwipeX(null)
            }}
          >
            <div className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary p-1.5">
              {kinds.map((k) => {
                const Icon = kindMeta[k].icon
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold transition-all',
                      kind === k ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                    )}
                  >
                    <Icon className="size-4" />
                    {kindMeta[k].label}
                  </button>
                )
              })}
            </div>

            <div className="mt-4">
              {kind === 'email' ? (
                <input
                  type="email"
                  value={emailValue}
                  onChange={(e) => setEmailValue(e.target.value)}
                  placeholder="ou@egzanp.com"
                  className="h-13 w-full rounded-2xl border border-input bg-card px-4 font-medium outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
                />
              ) : null}
              {kind === 'phone' ? (
                <label className="flex h-13 items-center gap-2 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                  <span className="font-mono font-semibold text-muted-foreground">+509</span>
                  <input
                    inputMode="numeric"
                    value={phoneValue}
                    onChange={(e) => setPhoneValue(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    placeholder="3441 2288"
                    className="h-full w-full bg-transparent font-mono font-medium outline-none placeholder:text-muted-foreground/70"
                  />
                </label>
              ) : null}
              {kind === 'tag' ? (
                <>
                  <label className="flex h-13 items-center gap-2 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
                    <span className="font-bold text-muted-foreground">@</span>
                    <input
                      value={tagValue}
                      onChange={(e) => setTagValue(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="non_itilizatè"
                      className="h-full w-full bg-transparent font-medium outline-none placeholder:text-muted-foreground/70"
                    />
                  </label>
                  {tagUi ? (
                    <p
                      className={cn(
                        'mt-2 flex items-center gap-1.5 text-xs font-semibold',
                        tagUi === 'free' ? 'text-success' : 'text-destructive',
                      )}
                    >
                      {tagUi === 'free' ? (
                        <>
                          <BadgeCheck className="size-3.5" /> Tag la disponib!
                        </>
                      ) : tagUi === 'short' ? (
                        <>Omwen 4 karaktè.</>
                      ) : (
                        <>Tag sa a deja pran.</>
                      )}
                    </p>
                  ) : null}
                </>
              ) : null}
              {kind === 'random' ? (
                <div className="flex items-center gap-2 rounded-2xl bg-secondary p-4">
                  <Shuffle className="size-4 shrink-0 text-primary" />
                  <span className="break-all font-mono text-sm font-semibold">{randValue || '…'}</span>
                  <button
                    type="button"
                    onClick={() => setRandValue(randomKey())}
                    aria-label="Rejenere"
                    className="ml-auto shrink-0 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
                  >
                    Rejenere
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {existsMsg ? (
            <div className="mt-4 rounded-2xl bg-accent/10 p-4 text-center">
              <p className="text-sm font-semibold text-accent">{existsMsg}</p>
              <button
                type="button"
                onClick={() => setExistsMsg(null)}
                className="mt-2 text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                M konprann
              </button>
            </div>
          ) : null}

          <div className="pt-5">
            <PrimaryButton disabled={!canSubmit} onClick={submitKey}>
              Kreye kle a
            </PrimaryButton>
          </div>
        </Overlay>
      ) : null}

      {/* --------------------------------------------------- OTP verify sheet */}
      {verifyTarget ? (
        <OtpSheet
          target={verifyTarget}
          onVerified={() => {
            setKeys((ks) => ks.map((k) => (k.id === verifyTarget.id ? { ...k, verified: true } : k)))
            setVerifyTarget(null)
          }}
          onClose={() => setVerifyTarget(null)}
        />
      ) : null}

      {/* ------------------------------------------------------- Delete confirm */}
      {deleteTarget ? (
        <CenteredOverlay onClose={() => setDeleteTarget(null)}>
          <div className="flex flex-col items-center pt-2 text-center">
            <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
              <Trash2 className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">Efase kle sa a?</h2>
            <p className="mt-1 max-w-64 text-sm text-muted-foreground">
              « {deleteTarget.value} » pa p ka sèvi ankò pou resevwa lajan sou piYès.
            </p>
            <div className="mt-6 flex w-full flex-col gap-2">
              <PrimaryButton
                className="bg-destructive shadow-destructive/25"
                onClick={() => {
                  setKeys((ks) => ks.filter((k) => k.id !== deleteTarget.id))
                  setDeleteTarget(null)
                }}
              >
                Wi, efase
              </PrimaryButton>
              <PrimaryButton variant="secondary" onClick={() => setDeleteTarget(null)}>
                Anile
              </PrimaryButton>
            </div>
          </div>
        </CenteredOverlay>
      ) : null}

      {/* ------------------------------------------------------- Leave warning */}
      {showLeave ? (
        <CenteredOverlay onClose={() => setShowLeave(false)}>
          <div className="flex flex-col items-center pt-2 text-center">
            <span className="flex size-14 items-center justify-center rounded-3xl bg-accent/12 text-accent">
              <AlertTriangle className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">Kite ekran an?</h2>
            <p className="mt-1 max-w-64 text-sm text-muted-foreground">
              Mesaj ou te ekri a ap pèdi si ou soti kounye a.
            </p>
            <div className="mt-6 flex w-full flex-col gap-2">
              <PrimaryButton variant="secondary" onClick={back}>
                Wi, kite
              </PrimaryButton>
              <PrimaryButton onClick={() => setShowLeave(false)}>Rete isit la</PrimaryButton>
            </div>
          </div>
        </CenteredOverlay>
      ) : null}
    </div>
  )
}

function ConfirmRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
      {value}
    </div>
  )
}

function OtpSheet({
  target,
  onVerified,
  onClose,
}: {
  target: SecondaryKey
  onVerified: () => void
  onClose: () => void
}) {
  const [code, setCode] = useState('')
  const [otpError, setOtpError] = useState(false)
  const channel = target.type === 'phone' ? 'SMS' : 'imèl'

  useEffect(() => {
    if (code.length === 6) {
      // Mock : seul le kod demo passe (POST /user/keys/{id}/verify).
      if (code === appConfig.mockOtpCode) {
        const t = setTimeout(onVerified, 300)
        return () => clearTimeout(t)
      }
      setOtpError(true)
      const t2 = window.setTimeout(() => {
        setOtpError(false)
        setCode('')
      }, 900)
      return () => clearTimeout(t2)
    }
  }, [code, onVerified])

  return (
    <CenteredOverlay onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Mail className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-extrabold">Antre kod la</h2>
        <p className="mt-1 max-w-64 text-sm text-muted-foreground">
          Nou voye yon kod 6 chif via {channel} nan « {target.value} ».
        </p>
        <input
          inputMode="numeric"
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className={cn(
            'mt-5 h-14 w-44 rounded-2xl border bg-secondary text-center font-mono text-2xl font-bold tracking-[0.5em] outline-none focus:ring-4',
            otpError
              ? 'border-destructive focus:border-destructive focus:ring-destructive/12'
              : 'border-input focus:border-primary focus:ring-primary/12',
          )}
          placeholder="······"
        />
        {otpError ? (
          <p className="mt-2 text-xs font-semibold text-destructive">
            Kòd pa bon — eseye ankò. (Demo : {appConfig.mockOtpCode})
          </p>
        ) : null}
      </div>
    </CenteredOverlay>
  )
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative flex max-h-[85%] w-full flex-col overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-input" />
        {children}
      </div>
    </div>
  )
}

function CenteredOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">{children}</div>
    </div>
  )
}
