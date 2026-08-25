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

type Mode = 'individual' | 'business'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// === LOGOS ===
function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

function AppleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  )
}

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
      return {
        firstName: firstName.trim().length >= 2,
        lastName: lastName.trim().length >= 2,
        contact:
          (EMAIL_RE.test(email) && !emailTaken) ||
          (phone.replace(/\D/g, '').length >= 8 && !phoneTaken),
        password: password.length >= 6,
        confirm: confirm.length > 0 && confirm === password,
      }
    }
    return {
      firstName: companyName.trim().length >= 2,
      lastName: repName.trim().length >= 2,
      contact:
        EMAIL_RE.test(email) &&
        phone.replace(/\D/g, '').length >= 8 &&
        !emailTaken &&
        !phoneTaken,
      password: password.length >= 6,
      confirm: confirm.length > 0 && confirm === password,
      extra: sector.trim().length >= 2 && nif.trim().length >= 5 && address.trim().length >= 3,
    }
  }, [mode, firstName, lastName, email, phone, password, confirm, companyName, repName, sector, nif, address, emailTaken, phoneTaken])

  const allOk = Object.values(v).every(Boolean)

  const submit = () => {
    const labels: string[] = []
    if (!v.firstName) labels.push(mode === 'individual' ? 'Non' : 'Non antrepriz la')
    if (!v.lastName) labels.push(mode === 'individual' ? 'Siyati' : 'Représentan')
    if (!v.contact) labels.push('Imèl valid + telefòn (8 chif)')
    if (!v.password) labels.push('Modpas (omwen 6 karaktè)')
    if (!v.confirm) labels.push('Konfimasyon modpas')
    if (mode === 'business' && !v.extra) labels.push('Sektè, NIF ak adrès')
    if (!agree) labels.push('Aksepte Kondisyon yo')

    if (labels.length > 0) {
      setMissingOpen(labels)
      return
    }
    showToast('Kont ou kreye!', 'success')
    push('otp', {
      channel: EMAIL_RE.test(email) ? 'email' : 'sms',
      destination: EMAIL_RE.test(email) ? email : `+509 ${phone}`,
    })
  }

  const social = (name: string) => showToast(`${name} — bientôt disponible.`, 'info')

  return (
    <div className="flex h-full min-h-0 flex-col">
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
              <LabeledInput
                icon={AtSign}
                label="Tag piYès ou"
                placeholder="@non_ou"
                value={tag}
                ok={tag.replace('@', '').length >= 4}
                onChange={(val) => setTag('@' + val.toLowerCase().replace(/[^a-z0-9_@]/g, ''))}
              />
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

          {/* Social login - AJOUTÉ */}
          <div>
            <p className="text-center text-xs font-medium text-muted-foreground">oswa enskri ak</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => social('Google')}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.97]"
              >
                <GoogleLogo className="size-5 shrink-0" />
                Google
              </button>
              <button
                type="button"
                onClick={() => social('Apple')}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.97]"
              >
                <AppleLogo className="size-5 shrink-0" />
                Apple
              </button>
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