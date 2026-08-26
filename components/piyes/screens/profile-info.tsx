// components/piyes/screens/profile-info.tsx

'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  BadgeCheck,
  ShieldCheck,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  Pencil,
  X,
  Save,
  Mail,
  Smartphone,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { AvatarEditor } from '../avatar-editor'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { currentUser, secondaryKeys, updateUserMock } from '@/lib/data/user'
import { copyText } from '@/lib/clipboard'
import { appConfig } from '@/lib/data/config'
import type { User } from '@/lib/types'
import { cn } from '@/lib/utils'

type Draft = Pick<User, 'fullName' | 'tag' | 'phone' | 'email' | 'address' | 'nationality' | 'dob' | 'nif'>
type OtpField = 'email' | 'phone' | null

export function ProfileInfoScreen() {
  const { push, back } = useNav()
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Draft>(snapshot())
  const [avatarOpen, setAvatarOpen] = useState(false)

  const [otpField, setOtpField] = useState<OtpField>(null)
  const [otpValue, setOtpValue] = useState('')

  const [tagUi, setTagUi] = useState<'free' | 'taken' | 'short'>('short')
  useEffect(() => {
    if (!editing) return
    setTagUi('short')
    const t = setTimeout(() => {
      const v = draft.tag.trim().toLowerCase().replace(/^@/, '')
      if (v.length < 4) return setTagUi('short')
      const taken =
        v === currentUser.tag.replace('@', '').toLowerCase() ||
        secondaryKeys.some((k) => k.value.replace('@', '').toLowerCase() === v)
      setTagUi(taken ? 'taken' : 'free')
    }, 500)
    return () => clearTimeout(t)
  }, [draft.tag, editing])

  const dirty = useMemo(() => {
    const s = snapshot()
    return (Object.keys(s) as (keyof Draft)[]).some((k) => s[k] !== draft[k])
  }, [draft])

  const pendingOtp = otpField !== null

  const startEdit = () => {
    setDraft(snapshot())
    setEditing(true)
  }

  const cancelEdit = () => {
    setDraft(snapshot())
    setEditing(false)
    setOtpField(null)
    setOtpValue('')
  }

  const save = async () => {
    if (pendingOtp) {
      showToast('Verifye kod la anvan ou anrejistre.', 'error')
      return
    }
    if (!dirty) return
    if (editing && tagUi === 'taken') return
    if (!draft.fullName.trim()) {
      showToast('Non konplè obligatwa.', 'error')
      return
    }
    if (draft.tag.trim().length < 4) {
      showToast('Tag la dwe gen omwen 4 karaktè.', 'error')
      return
    }
    const hasContact =
      (draft.email.trim().includes('@') && draft.email.includes('.')) ||
      draft.phone.replace(/\D/g, '').length >= 8
    if (!hasContact) {
      showToast('Ajoute omwen yon imèl valid oswa yon telefòn (8 chif).', 'error')
      return
    }
    await new Promise((r) => setTimeout(r, 500))
    updateUserMock({ ...draft, tag: normalizeTag(draft.tag) })
    setDraft(snapshot())
    setEditing(false)
    showToast('Pwofil ou mete ajou!', 'success')
  }

  const onDraftChange = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    if (patch.email !== undefined && patch.email !== currentUser.email) {
      const v = patch.email.trim()
      if (v.includes('@') && v.includes('.') && v.length >= 5) requestOtp('email', patch.email)
    } else if (patch.phone !== undefined && patch.phone !== currentUser.phone) {
      const digits = patch.phone.replace(/\D/g, '').replace(/^509/, '')
      if (digits.length >= 8) requestOtp('phone', patch.phone)
    }
  }

  const requestOtp = (field: Exclude<OtpField, null>, value: string) => {
    if (!value.trim()) {
      setOtpField(null)
      return
    }
    setOtpField(field)
    setOtpValue('')
    showToast(`Kod verifikasyon voye via ${field === 'email' ? 'imèl' : 'SMS'}`, 'info')
  }

  const verifyOtp = () => {
    if (otpValue.length !== 6 || !otpField) return
    updateUserMock(otpField === 'email' ? { email: draft.email } : { phone: draft.phone })
    setOtpField(null)
    setOtpValue('')
    showToast(otpField === 'email' ? 'Imèl ou verifye!' : 'Telefòn ou verifye!', 'success')
  }

  const cancelOtp = () => {
    if (otpField === 'email') setDraft((d) => ({ ...d, email: currentUser.email }))
    if (otpField === 'phone') setDraft((d) => ({ ...d, phone: currentUser.phone }))
    setOtpField(null)
    setOtpValue('')
  }

  const [showLeave, setShowLeave] = useState(false)
  const handleBack = () => {
    if (dirty || pendingOtp) setShowLeave(true)
    else back()
  }

  const copyAccount = async () => {
    const ok = await copyText(currentUser.accountNumber ?? '')
    if (!ok) return showToast('Kopi pa reyisi.', 'error')
    setCopied(true)
    showToast('Nimewo kont ou kopye!', 'success')
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Enfòmasyon pèsonèl"
        onBack={handleBack}
        right={
          editing ? (
            dirty ? (
              <button
                type="button"
                onClick={save}
                disabled={pendingOtp || tagUi === 'taken'}
                aria-label="Enrejistre"
                className={cn(
                  'flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all active:scale-90',
                  (pendingOtp || tagUi === 'taken') && 'opacity-40',
                )}
              >
                <Save className="size-5" strokeWidth={2.2} />
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                aria-label="Anile"
                className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
              >
                <X className="size-5" strokeWidth={2.2} />
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={startEdit}
              aria-label="Modifye"
              className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all active:scale-90"
            >
              <Pencil className="size-4.5" strokeWidth={2.2} />
            </button>
          )
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-8">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Identity header */}
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => editing && setAvatarOpen(true)}
              aria-label="Chanje foto pwofil"
              className={cn(
                'relative rounded-full transition-transform',
                editing ? 'active:scale-95' : 'cursor-default',
              )}
            >
              <Avatar
                initials={currentUser.initials}
                color={currentUser.avatarColor}
                src={currentUser.avatarUrl}
                size="xl"
              />
              {editing && (
                <span className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
                  <Pencil className="size-3.5" />
                </span>
              )}
            </button>
            <div className="mt-3 flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold leading-tight">{currentUser.fullName}</h1>
              {currentUser.verified && <BadgeCheck className="size-5 shrink-0 text-primary" />}
            </div>
            <p className="text-sm font-semibold text-primary">{normalizeTag(draft.tag)}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{draft.phone}</p>
          </div>

          {/* Verified banner — conditionnel (V0 conditional banner) */}
          {currentUser.verified ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-success/20 bg-success/10 px-4 py-3 text-success">
              <ShieldCheck className="size-5 shrink-0" />
              <p className="text-sm font-semibold">Idantite ou verifye</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => push('identity-verification')}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-left text-primary transition active:scale-[0.98]"
            >
              <AlertCircle className="size-5 shrink-0" />
              <span className="flex-1">
                <span className="block text-sm font-bold">Idantite ou poko verifye</span>
                <span className="block text-xs opacity-80">Verifye kounye a — 2 min</span>
              </span>
              <ChevronRight className="size-4 shrink-0" />
            </button>
          )}

          {/* Account number */}
          <button
            onClick={copyAccount}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 shadow-sm transition hover:bg-secondary active:scale-[0.98]"
          >
            <div className="text-left">
              <p className="text-xs font-medium text-muted-foreground">Nimewo kont</p>
              <p className="font-mono text-sm font-semibold">{currentUser.accountNumber ?? 'PY-0017-4421'}</p>
            </div>
            <span
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
                copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
              )}
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Kopye' : 'Kopye'}
            </span>
          </button>

          {/* Editable details */}
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            {editing ? (
              <div className="divide-y divide-border">
                <EditRow label="Non konplè">
                  <input
                    value={draft.fullName}
                    onChange={(e) => onDraftChange({ fullName: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none"
                  />
                </EditRow>
                <EditRow label="Tag">
                  <input
                    value={draft.tag}
                    onChange={(e) =>
                      onDraftChange({
                        tag: '@' + e.target.value.toLowerCase().replace(/[^a-z0-9_@]/g, ''),
                      })
                    }
                    className={cn(
                      'w-full bg-transparent text-right text-[15px] font-semibold outline-none',
                      tagUi === 'taken' && 'text-destructive',
                    )}
                  />
                </EditRow>
                {tagUi === 'taken' && (
                  <p className="bg-destructive/8 px-4 py-2 text-right text-xs font-semibold text-destructive">
                    Tag sa a deja pran.
                  </p>
                )}
                <EditRow label="Telefòn" icon={<Smartphone className="size-3.5" />} pending={otpField === 'phone'}>
                  <input
                    value={draft.phone}
                    onChange={(e) => onDraftChange({ phone: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none"
                  />
                </EditRow>
                <EditRow label="Imèl" icon={<Mail className="size-3.5" />} pending={otpField === 'email'}>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => onDraftChange({ email: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none"
                  />
                </EditRow>
                <EditRow label="Adrès">
                  <input
                    value={draft.address ?? ''}
                    placeholder="Petyonvil, Ayiti"
                    onChange={(e) => onDraftChange({ address: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none placeholder:text-muted-foreground/50"
                  />
                </EditRow>
                <EditRow label="Nasyonalite">
                  <input
                    value={draft.nationality ?? ''}
                    onChange={(e) => onDraftChange({ nationality: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none"
                  />
                </EditRow>
                <EditRow label="Dat nesans">
                  <input
                    type="date"
                    value={draft.dob ?? ''}
                    onChange={(e) => onDraftChange({ dob: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none"
                  />
                </EditRow>
                <EditRow label="NIF">
                  <input
                    value={draft.nif ?? ''}
                    placeholder="00-0000-0"
                    onChange={(e) => onDraftChange({ nif: e.target.value })}
                    className="w-full bg-transparent text-right text-[15px] font-semibold outline-none placeholder:text-muted-foreground/50"
                  />
                </EditRow>
              </div>
            ) : (
              <div className="divide-y divide-border">
                <DetailRow label="Non konplè" value={currentUser.fullName} />
                <DetailRow label="Tag" value={currentUser.tag} />
                <DetailRow label="Telefòn" value={currentUser.phone} />
                <DetailRow label="Imèl" value={currentUser.email} />
                {currentUser.address && <DetailRow label="Adrès" value={currentUser.address} />}
                <DetailRow label="Nasyonalite" value={currentUser.nationality ?? 'Ayityen'} />
              </div>
            )}
          </div>

          {/* Inline OTP banner */}
          {otpField && (
            <div className="rounded-2xl border border-primary/20 bg-primary/6 p-4">
              <p className="text-sm font-bold text-primary">
                Verifye {otpField === 'email' ? 'imèl ou' : 'telefòn ou'}
              </p>
              <p className="mt-0.5 break-all text-xs text-muted-foreground">
                Nou voye yon kod 6 chif via {otpField === 'email' ? 'imèl' : 'SMS'} sou «{' '}
                {otpField === 'email' ? draft.email : draft.phone} ».
              </p>
              <div className="mt-3 flex items-center gap-2">
                <input
                  inputMode="numeric"
                  autoFocus
                  value={otpValue}
                  onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className={cn(
                    'h-12 flex-1 rounded-xl border border-border/70 bg-card text-center font-mono text-lg font-bold tracking-[0.35em] outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12',
                  )}
                  placeholder="······"
                />
                <button
                  type="button"
                  onClick={cancelOtp}
                  aria-label="Anile OTP"
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card text-muted-foreground shadow-sm transition hover:bg-secondary active:scale-90"
                >
                  <X className="size-4.5" />
                </button>
              </div>
              <PrimaryButton
                className="mt-3 h-11 text-sm"
                disabled={otpValue.length !== 6}
                onClick={verifyOtp}
              >
                Verifye
              </PrimaryButton>
            </div>
          )}

          {editing && !pendingOtp && (
            <p className="text-center text-xs text-muted-foreground">
              Chanjman imèl oswa telefòn mande yon verifikasyon kod.
            </p>
          )}

          {/* Related actions */}
          {!editing && (
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
              {[
                { label: 'Verifye idantite', to: 'identity-verification' as const },
                { label: 'Kòd QR mwen', to: 'my-qr-code' as const },
                { label: 'Sekirite ak kòd sekrè', to: 'security' as const },
              ].map((row, i) => (
                <button
                  key={row.label}
                  onClick={() => push(row.to)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary active:bg-muted"
                  style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                >
                  <span className="flex-1 font-semibold">{row.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}

          <button
            onClick={handleBack}
            className="w-full py-2 text-center text-sm font-semibold text-primary hover:underline"
          >
            Retounen
          </button>

          <p className="text-center text-xs text-muted-foreground">
            {appConfig.appName} · vèsyon {appConfig.version}
          </p>
        </div>
      </div>

      {/* Avatar editor */}
      {avatarOpen && (
        <AvatarEditor
          currentSrc={currentUser.avatarUrl}
          initials={currentUser.initials}
          onSave={(dataUrl) => {
            updateUserMock({ avatarUrl: dataUrl })
            setAvatarOpen(false)
            showToast('Foto pwofil ou mete ajou!', 'success')
          }}
          onRemove={() => {
            updateUserMock({ avatarUrl: '' })
            showToast('Foto a retire.', 'info')
          }}
          onClose={() => setAvatarOpen(false)}
        />
      )}

      {/* Leave warning */}
      {showLeave && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowLeave(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-accent/12 text-accent">
                <Pencil className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Kite san sove?</h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                Ou gen chanjman ki poko anrejistre. Yo ap pèdi si ou soti.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  variant="secondary"
                  onClick={() => {
                    cancelEdit()
                    setShowLeave(false)
                    back()
                  }}
                >
                  Kite san sove
                </PrimaryButton>
                <PrimaryButton onClick={() => setShowLeave(false)}>Rete epi modifye</PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function snapshot(): Draft {
  return {
    fullName: currentUser.fullName,
    tag: currentUser.tag,
    phone: currentUser.phone,
    email: currentUser.email,
    address: currentUser.address ?? '',
    nationality: currentUser.nationality ?? '',
    dob: currentUser.dob ?? '',
    nif: currentUser.nif ?? '',
  }
}

function normalizeTag(tag: string): string {
  const v = tag.trim().replace(/^@+/, '')
  return v ? `@${v}` : '@'
}

function EditRow({
  label,
  children,
  icon,
  pending,
}: {
  label: string
  children: React.ReactNode
  icon?: React.ReactNode
  pending?: boolean
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="flex min-w-24 items-center gap-1 text-sm font-medium text-muted-foreground">
        {icon}
        {label}
        {pending && (
          <span className="ml-1 rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-accent">
            OTP
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="truncate text-right text-[15px] font-semibold">{value}</span>
    </div>
  )
}