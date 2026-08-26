// components/piyes/screens/register.tsx

'use client'

import { useMemo, useState } from 'react'
import {
  User,
  Phone,
  AtSign,
  Mail,
  Lock,
  Building2,
  Check,
  X,
  FileText,
  Shield,
  Eye,
  EyeOff,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { currentUser } from '@/lib/data/user'
import { mockUserSearch } from '@/data'
import { cn } from '@/lib/utils'
import { GoogleLogo, AppleLogo, SocialButton } from '../social-logos'

type Mode = 'individual' | 'business'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterScreen() {
  const { push, replace, back } = useNav()
  const { showToast } = useToast()
  const [mode, setMode] = useState<Mode>('individual')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tag, setTag] = useState('')

  const [companyName, setCompanyName] = useState('')
  const [repName, setRepName] = useState('')
  const [sector, setSector] = useState('')
  const [nif, setNif] = useState('')
  const [address, setAddress] = useState('')

  const [agree, setAgree] = useState(false)
  const [legalOpen, setLegalOpen] = useState<'terms' | 'privacy' | null>(null)
  const [missingOpen, setMissingOpen] = useState<string[] | null>(null)
  const [touchX, setTouchX] = useState<number | null>(null)

  const emailTaken = useMemo(
    () =>
      EMAIL_RE.test(email) &&
      [currentUser.email, ...mockUserSearch.map((u) => u.email)]
        .filter(Boolean)
        .some((e) => e!.toLowerCase() === email.trim().toLowerCase()),
    [email],
  )
  const phoneTaken = useMemo(() => {
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 8) return false
    return [currentUser.phone, ...mockUserSearch.map((u) => u.phone ?? '')]
      .filter(Boolean)
      .some((p) => p.replace(/\D/g, '').endsWith(digits))
  }, [phone])

  const tagClean = tag.replace(/^@+/, '').trim().toLowerCase()
  const tagTaken = useMemo(() => {
    if (tagClean.length < 3) return false
    return [currentUser.tag, ...mockUserSearch.map((u) => u.tag)]
      .filter(Boolean)
      .some((t) => t.replace(/^@+/, '').toLowerCase() === tagClean)
  }, [tagClean])

  const pwdStrength = useMemo(() => {
    let s = 0
    if (password.length >= 6) s++
    if (password.length >= 10) s++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) s++
    if (/\d/.test(password) && /[^a-zA-Z0-9]/.test(password)) s++
    return Math.min(s, 3)
  }, [password])

  const v = useMemo(() => {
    if (mode === 'individual') {
      const tagOk = tagClean === '' || (tagClean.length >= 3 && !tagTaken)
      return {
        firstName: firstName.trim().length >= 2,
        lastName: lastName.trim().length >= 2,
        contact:
          (EMAIL_RE.test(email) && !emailTaken) ||
          (phone.replace(/\D/g, '').length >= 8 && !phoneTaken),
        password: password.length >= 6,
        confirm: confirm.length > 0 && confirm === password,
        tag: tagOk,
      }
    }
    return {
      firstName: companyName.trim().length >= 2,
      lastName: repName.trim().length >= 2,
      contact:
        (EMAIL_RE.test(email) && !emailTaken) ||
        (phone.replace(/\D/g, '').length >= 8 && !phoneTaken),
      password: password.length >= 6,
      confirm: confirm.length > 0 && confirm === password,
      extra: sector.trim().length >= 2 && nif.trim().length >= 5 && address.trim().length >= 3,
    }
  }, [mode, firstName, lastName, email, phone, password, confirm, companyName, repName, sector, nif, address, emailTaken, phoneTaken, tagClean, tagTaken])

  const allOk = Object.values(v).every(Boolean)

  const submit = () => {
    const labels: string[] = []
    if (!v.firstName) labels.push(mode === 'individual' ? 'Non' : 'Non antrepriz la')
    if (!v.lastName) labels.push(mode === 'individual' ? 'Siyati' : 'Représentan')
    if (!v.contact) labels.push('Imèl valid + telefòn (8 chif)')
    if (!v.password) labels.push('Modpas (omwen 6 karaktè)')
    if (!v.confirm) labels.push('Konfimasyon modpas')
    if (mode === 'individual' && !v.tag) labels.push(tagTaken ? 'Tag deja pran' : 'Tag twò kout (min 3 karaktè)')
    if (mode === 'business' && !v.extra) labels.push('Sektè, NIF ak adrès')
    if (!agree) labels.push('Aksepte Kondisyon yo')

    if (labels.length > 0) {
      setMissingOpen(labels)
      return
    }
    // Tag opsyonèl — V0: pa gen champ tag, génération côté serveur. V1: auto-généré si vide.
    const finalTag =
      tagClean !== ''
        ? `@${tagClean}`
        : `@${(firstName + lastName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'piyes' + Math.floor(100 + Math.random() * 900)}`
    if (tagClean === '') showToast(`Tag otomatik: ${finalTag}`, 'info')
    else showToast('Kont ou kreye!', 'success')
    push('otp', {
      channel: EMAIL_RE.test(email) ? 'email' : 'sms',
      destination: EMAIL_RE.test(email) ? email.trim().toLowerCase() : `+509 ${phone.replace(/\D/g, '').slice(-8)}`,
    })
  }

  const social = async (name: string) => {
    showToast(`Connexion via ${name}…`, 'info')
    await new Promise(r => setTimeout(r, 1500))
    const provider = name === 'Google' ? 'google' : 'apple'
    push('otp', { providerId: provider })
    showToast(`Connecté via ${name}!`, 'success')
  }

  const onTouchStart = (e: React.TouchEvent) => setTouchX(e.touches[0].clientX)
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX == null) return
    const dx = e.changedTouches[0].clientX - touchX
    setTouchX(null)
    if (Math.abs(dx) < 50) return
    if (dx < 0 && mode === 'individual') setMode('business')
    else if (dx > 0 && mode === 'business') setMode('individual')
  }

  return (
    <div className="flex h-full min-h-0 flex-col" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <StatusBar />
      <ScreenHeader onBack={back} />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          <div>
            <h1 className="text-2xl font-extrabold">Kreye kont ou</h1>
            <p className="mt-1 text-muted-foreground">Sa pran mwens pase yon minit.</p>
          </div>

          {/* Mode switch */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
            {(['individual', 'business'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                  mode === m
                    ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                {m === 'individual' ? <User className="size-3.5" /> : <Building2 className="size-3.5" />}
                {m === 'individual' ? 'Endividi' : 'Antrepriz'}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <LabeledInput
              icon={mode === 'individual' ? User : Building2}
              label={mode === 'individual' ? 'Non' : 'Non antrepriz'}
              placeholder={mode === 'individual' ? 'Jean' : 'Magasin Lakay SA'}
              value={mode === 'individual' ? firstName : companyName}
              ok={v.firstName}
              onChange={(val) => (mode === 'individual' ? setFirstName(val) : setCompanyName(val))}
            />

            <LabeledInput
              icon={UserRoundIcon}
              label={mode === 'individual' ? 'Siyati' : 'Représentan legal'}
              placeholder={mode === 'individual' ? 'Baptiste' : 'Non représentant an'}
              value={mode === 'individual' ? lastName : repName}
              ok={v.lastName}
              onChange={(val) => (mode === 'individual' ? setLastName(val) : setRepName(val))}
            />

            <LabeledInput
              icon={Mail}
              label="Imèl"
              type="email"
              inputMode="email"
              placeholder="ou@egzanp.com"
              value={email}
              ok={EMAIL_RE.test(email)}
              onChange={setEmail}
            />

            <LabeledInput
              icon={Phone}
              label="Telefòn (+509)"
              type="tel"
              inputMode="tel"
              placeholder="3441 2288"
              value={phone}
              ok={phone.replace(/\D/g, '').length >= 8}
              onChange={(val) => setPhone(val.replace(/\D/g, '').slice(0, 8))}
            />

            {mode === 'business' ? (
              <>
                <LabeledInput
                  icon={Building2}
                  label="Sektè aktivite"
                  placeholder="Komès, edikasyon…"
                  value={sector}
                  ok={sector.trim().length >= 2}
                  onChange={setSector}
                />
                <LabeledInput
                  icon={FileText}
                  label="NIF"
                  placeholder="00-0000-0"
                  value={nif}
                  ok={nif.trim().length >= 5}
                  onChange={setNif}
                />
                <LabeledInput
                  icon={Building2}
                  label="Adrès"
                  placeholder="Delmas 33, Pòtoprens"
                  value={address}
                  ok={address.trim().length >= 3}
                  onChange={setAddress}
                />
              </>
            ) : (
              <>
                <LabeledInput
                  icon={AtSign}
                  label="Tag piYès ou (opsyonèl)"
                  placeholder="@non_ou — kite vid pou otomatik"
                  value={tag}
                  ok={tagClean === '' || (tagClean.length >= 3 && !tagTaken)}
                  error={tagTaken ? 'Tag sa a deja pran.' : tagClean !== '' && tagClean.length < 3 ? 'Min 3 karaktè.' : undefined}
                  onChange={(val) => {
                    const cleaned = val.toLowerCase().replace(/[^a-z0-9_@]/g, '').replace(/^@+/, '')
                    setTag(cleaned ? `@${cleaned}` : '')
                  }}
                />
                <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
                  {tagClean === ''
                    ? 'Si ou kite vid, nou kreye @tag la otomatikman (ex: @jeanbaptiste). Ou ka chanje l pita.'
                    : tagTaken
                      ? 'Chwazi yon lòt tag.'
                      : 'Tag disponib ✔'}
                </p>
              </>
            )}

            {/* Password strength */}
            {password.length > 0 && (
              <div className="flex items-center gap-2 px-1">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 flex-1 rounded-full transition-colors duration-200',
                        pwdStrength > i
                          ? pwdStrength === 1
                            ? 'bg-destructive'
                            : pwdStrength === 2
                              ? 'bg-accent'
                              : 'bg-success'
                          : 'bg-input',
                      )}
                    />
                  ))}
                </div>
                <span
                  className={cn(
                    'text-[11px] font-bold',
                    pwdStrength === 1
                      ? 'text-destructive'
                      : pwdStrength === 2
                        ? 'text-accent'
                        : 'text-success',
                  )}
                >
                  {pwdStrength === 1 ? 'Fèb' : pwdStrength === 2 ? 'Mwayèn' : 'Fò'}
                </span>
              </div>
            )}

            {emailTaken && (
              <p className="px-1 text-xs font-semibold text-destructive">
                Imèl sa a deja gen yon kont piYès.
              </p>
            )}
            {phoneTaken && (
              <p className="px-1 text-xs font-semibold text-destructive">
                Nimewo sa a deja gen yon kont piYès.
              </p>
            )}

            <div>
              <LabeledInput
                icon={Lock}
                label="Modpas"
                type="password"
                hideToggle
                placeholder="Omwen 6 karaktè"
                value={password}
                ok={v.password}
                onChange={setPassword}
              />
              <div className="mt-3">
                <LabeledInput
                  icon={Lock}
                  label="Konfime modpas"
                  type="password"
                  hideToggle
                  placeholder="Menm modpas la"
                  value={confirm}
                  ok={v.confirm}
                  error={confirm.length > 0 && !v.confirm ? 'Yo pa menm.' : undefined}
                  onChange={setConfirm}
                />
              </div>
            </div>

            {/* Terms */}
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span className="text-xs leading-relaxed text-muted-foreground">
                Mwen aksepte{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setLegalOpen('terms')
                  }}
                  className="font-bold text-primary hover:underline"
                >
                  Kondisyon yo
                </button>{' '}
                ak{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setLegalOpen('privacy')
                  }}
                  className="font-bold text-primary hover:underline"
                >
                  Règleman sou vi prive a
                </button>
                .
              </span>
            </label>
          </div>

          <PrimaryButton className="mt-2" disabled={!allOk || !agree} onClick={submit}>
            Kreye kont mwen
          </PrimaryButton>

          {/* Social login */}
          <div>
            <p className="text-center text-xs font-medium text-muted-foreground">oswa enskri ak</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <SocialButton
                provider="google"
                onClick={() => social('Google')}
              />
              <SocialButton
                provider="apple"
                onClick={() => social('Apple')}
              />
            </div>
          </div>

          <p className="pb-2 text-center text-sm text-muted-foreground">
            Ou gen yon kont?{' '}
            <button
              type="button"
              onClick={() => replace('login')}
              className="font-bold text-primary hover:underline"
            >
              Konekte
            </button>
          </p>
        </div>
      </div>

      {/* Legal modal */}
      {legalOpen && (
        <Overlay onClose={() => setLegalOpen(null)}>
          <div className="flex items-center gap-2">
            {legalOpen === 'terms' ? (
              <FileText className="size-5 text-primary" />
            ) : (
              <Shield className="size-5 text-primary" />
            )}
            <h2 className="text-lg font-extrabold">
              {legalOpen === 'terms' ? 'Kondisyon itilizasyon' : 'Règleman sou vi prive'}
            </h2>
          </div>
          <div className="mt-3 max-h-72 space-y-3 overflow-y-auto text-sm leading-relaxed text-muted-foreground">
            <p>
              1. Sèvis piYès la se yon portfeuil mobil ki pèmèt voye, resevwa ak jere lajan an goud
              (HTG) an Ayiti.
            </p>
            <p>
              2. Ou responsab pou kenbe kòd sekrè (PIN) ou ak aksè kont ou an sekirite. Tout
              tranzaksyon ki fèt ak PIN ou konsidere kòm lejitim.
            </p>
            <p>
              3. Frè yo afiche klèman anvan chak tranzaksyon. Vireman P2P ant itilizatè piYès yo gratis.
            </p>
            <p>
              4. Done pèsonèl ou (imèl, telefòn, idantite) pwoteje selon estanda endistri a e pa p
              pataje avèk twazyèm san otorizasyon ou.
            </p>
            <p>5. Ou ka fèmen kont ou nenpòt lè depi Paramèt → Sekirite → Zòn danje.</p>
          </div>
          <PrimaryButton className="mt-4" onClick={() => setLegalOpen(null)}>
            M konprann
          </PrimaryButton>
        </Overlay>
      )}

      {/* Missing fields modal */}
      {missingOpen && (
        <Overlay onClose={() => setMissingOpen(null)}>
          <div className="flex items-center gap-2">
            <X className="size-5 text-destructive" />
            <h2 className="text-lg font-extrabold">Chanj manke</h2>
          </div>
          <ul className="mt-3 space-y-2">
            {missingOpen.map((l) => (
              <li
                key={l}
                className="flex items-center gap-2 rounded-xl bg-destructive/8 px-3 py-2 text-sm font-semibold text-destructive"
              >
                {l}
              </li>
            ))}
          </ul>
          <PrimaryButton className="mt-4" onClick={() => setMissingOpen(null)}>
            Oke, n ap korije
          </PrimaryButton>
        </Overlay>
      )}
    </div>
  )
}

function UserRoundIcon({ className, strokeWidth }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  )
}

function LabeledInput({
  icon: Icon,
  label,
  ok,
  error,
  hideToggle,
  value,
  onChange,
  type = 'text',
  placeholder,
  inputMode,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  ok: boolean
  error?: string
  hideToggle?: boolean
  value?: string
  onChange?: (val: string) => void
  type?: string
  placeholder?: string
  inputMode?: 'text' | 'email' | 'tel'
}) {
  const [show, setShow] = useState(false)
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between px-1">
        <span className="text-sm font-semibold">{label}</span>
        <span
          className={cn(
            'flex size-4 items-center justify-center rounded-full',
            ok ? 'bg-success/15 text-success' : 'bg-secondary/60',
          )}
          aria-label={ok ? 'Valide' : 'Pa valide'}
        >
          {ok ? (
            <Check className="size-3" strokeWidth={3} />
          ) : (
            <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          )}
        </span>
      </span>
      <span
        className={cn(
          'flex items-center gap-3 rounded-2xl border bg-card px-4 shadow-sm focus-within:ring-4',
          error
            ? 'border-destructive focus-within:ring-destructive/12'
            : 'border-border/70 focus-within:border-primary focus-within:ring-primary/12',
        )}
      >
        <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
        <input
          value={value}
          type={hideToggle ? (show ? 'text' : 'password') : type}
          inputMode={inputMode}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-13 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/60"
        />
        {hideToggle && type === 'password' && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Kache' : 'Montre'}
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        )}
      </span>
      {error && <span className="mt-1 block px-1 text-xs font-semibold text-destructive">{error}</span>}
    </label>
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
      <div className="animate-[piyes-rise_0.3s] relative max-h-[85%] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        {children}
      </div>
    </div>
  )
}