'use client'

import { useEffect, useMemo, useState } from 'react'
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
  Clock3,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { secondaryKeys, currentUser } from '@/lib/data/user'
import type { SecondaryKey } from '@/lib/types'
import { cn } from '@/lib/utils'
import { copyText } from '@/lib/clipboard'
import { appConfig } from '@/lib/data/config'

type KeyKind = 'email' | 'phone' | 'tag' | 'random'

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

export function KeysSettingsScreen() {
  const { showToast } = useToast()
  const [keys, setKeys] = useState<SecondaryKey[]>(secondaryKeys)
  const [copied, setCopied] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [verifyTarget, setVerifyTarget] = useState<SecondaryKey | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SecondaryKey | null>(null)

  // Form state
  const [kind, setKind] = useState<KeyKind>('email')
  const [emailValue, setEmailValue] = useState('')
  const [phoneValue, setPhoneValue] = useState('')
  const [tagValue, setTagValue] = useState('')
  const [randValue, setRandValue] = useState(randomKey)

  const copy = async (value: string, id: string) => {
    const ok = await copyText(value)
    setCopied(ok ? id : null)
    showToast(ok ? 'Kle a kopye!' : 'Kopi pa reyisi.', ok ? 'success' : 'error')
    setTimeout(() => setCopied(null), 1600)
  }

  // Tag availability — debounced check against existing keys + own tag.
  const tagStatus = useMemo(() => {
    if (kind !== 'tag') return null
    const v = tagValue.trim().toLowerCase()
    if (v.length < 4) return 'short' as const
    if (v === currentUser.tag) return 'taken' as const
    if (keys.some((k) => k.value.replace('@', '').toLowerCase() === v)) return 'taken' as const
    return 'free' as const
  }, [kind, tagValue, keys])

  useEffect(() => {
    if (kind !== 'random') return
    const t = setInterval(() => setRandValue(randomKey()), 5000)
    return () => clearInterval(t)
  }, [kind])

  const canSubmit =
    (kind === 'email' && emailValue.includes('@') && emailValue.includes('.')) ||
    (kind === 'phone' && phoneValue.length === 9) ||
    (kind === 'tag' && tagStatus === 'free') ||
    kind === 'random'

  const submit = () => {
    const value =
      kind === 'email'
        ? emailValue.trim()
        : kind === 'phone'
          ? `+509 ${phoneValue.slice(0, 4)} ${phoneValue.slice(4, 6)} ${phoneValue.slice(6)}`
          : kind === 'tag'
            ? `@${tagValue.trim().toLowerCase()}`
            : randValue
    const created: SecondaryKey = {
      id: `key_${Date.now()}`,
      type: kind,
      value,
      verified: false,
      createdAt: new Date().toISOString(),
    }
    setKeys((ks) => [...ks, created])
    setAddOpen(false)
    setEmailValue('')
    setPhoneValue('')
    setTagValue('')
    setRandValue(randomKey())
    setVerifyTarget(created)
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kle idantite mwen"
        right={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label="Ajoute kle"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90"
          >
            <Plus className="size-6" strokeWidth={2.4} />
          </button>
        }
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm text-muted-foreground">
          Kle sa yo se fason lòt moun ka jwenn ou e voye w lajan. Verifye chak kle pou pi gwo sekirite.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {keys.map((k) => (
            <div key={k.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl',
                    k.verified ? 'bg-success/12 text-success' : 'bg-accent/12 text-accent',
                  )}
                >
                  <KeyRound className="size-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold leading-tight">{k.value}</p>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground capitalize">
                    {k.verified ? (
                      <>
                        <BadgeCheck className="size-3.5 text-success" /> Verifye ·{' '}
                        {kindMeta[k.type].label}
                      </>
                    ) : (
                      <>
                        <Clock3 className="size-3.5 text-accent" /> Pòko verifye
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                {!k.verified ? (
                  <button
                    type="button"
                    onClick={() => setVerifyTarget(k)}
                    className="rounded-full bg-accent/12 px-3 py-1.5 text-xs font-bold text-accent transition active:scale-95"
                  >
                    Verifye
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => copy(k.value, k.id)}
                  aria-label="Kopye"
                  className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold transition active:scale-95"
                >
                  {copied === k.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied === k.id ? 'Kopye!' : 'Kopye'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(k)}
                  aria-label="Efase"
                  className="flex size-8 items-center justify-center rounded-full bg-destructive/10 text-destructive transition active:scale-90"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
        >
          <Plus className="size-4" />
          Ajoute yon nouvo kle
        </button>
      </div>

      {/* Add key sheet */}
      {addOpen ? (
        <Overlay onClose={() => setAddOpen(false)}>
          <h2 className="text-lg font-extrabold">Nouvo kle</h2>
          <p className="mt-1 text-sm text-muted-foreground">Chwazi tip kle a epi antre valè a.</p>

          {/* Kind selector */}
          <div className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary p-1.5">
            {(Object.keys(kindMeta) as KeyKind[]).map((k) => {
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
                  onChange={(e) => setPhoneValue(e.target.value.replace(/\D/g, '').slice(0, 9))}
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
                    onChange={(e) =>
                      setTagValue(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                    }
                    placeholder="non_itilizatè"
                    className="h-full w-full bg-transparent font-medium outline-none placeholder:text-muted-foreground/70"
                  />
                </label>
                {tagStatus ? (
                  <p
                    className={cn(
                      'mt-2 flex items-center gap-1.5 text-xs font-semibold',
                      tagStatus === 'free' ? 'text-success' : 'text-destructive',
                    )}
                  >
                    {tagStatus === 'free' ? (
                      <>
                        <BadgeCheck className="size-3.5" /> Tag la disponib!
                      </>
                    ) : tagStatus === 'short' ? (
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
                <span className="break-all font-mono text-sm font-semibold">{randValue}</span>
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

          <div className="pt-5">
            <PrimaryButton disabled={!canSubmit} onClick={submit}>
              Kreye kle a
            </PrimaryButton>
          </div>
        </Overlay>
      ) : null}

      {/* OTP verify sheet */}
      {verifyTarget ? (
        <OtpSheet
          target={verifyTarget}
          onVerified={() => {
            setKeys((ks) =>
              ks.map((k) => (k.id === verifyTarget.id ? { ...k, verified: true } : k)),
            )
            setVerifyTarget(null)
          }}
          onClose={() => setVerifyTarget(null)}
        />
      ) : null}

      {/* Delete confirm */}
      {deleteTarget ? (
        <Overlay onClose={() => setDeleteTarget(null)}>
          <div className="flex flex-col items-center pt-2 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/12 text-destructive">
              <Trash2 className="size-6" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">Efase kle sa a?</h2>
            <p className="mt-1 max-w-64 text-sm text-muted-foreground">
              « {deleteTarget.value} » pa p ka sèvi pou resevwa lajan ankò.
            </p>
            <div className="mt-6 flex w-full flex-col gap-2">
              <PrimaryButton
                variant="primary"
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
        </Overlay>
      ) : null}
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

  useEffect(() => {
    if (code.length === 6) {
      // Mock : seul le kod demo passe (POST /user/keys/{id}/verify).
      if (code === appConfig.mockOtpCode) {
        const t = setTimeout(onVerified, 300)
        return () => clearTimeout(t)
      }
      setOtpError(true)
      setTimeout(() => {
        setOtpError(false)
        setCode('')
      }, 900)
    }
  }, [code, onVerified])

  return (
    <Overlay onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Mail className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-extrabold">Antre kod la</h2>
        <p className="mt-1 max-w-64 text-sm text-muted-foreground">
          Nou voye yon kod 6 chif nan « {target.value} ».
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
    </Overlay>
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
