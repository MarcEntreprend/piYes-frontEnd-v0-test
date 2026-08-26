// components/piyes/screens/settings.tsx

'use client'

import { useRef, useState } from 'react'
import {
  ChevronRight,
  Bell,
  Shield,
  Eye,
  UserCheck,
  FileText,
  Info,
  HelpCircle,
  KeyRound,
  Lock,
  CreditCard,
  Globe,
  SlidersHorizontal,
  Headset,
  MessageSquareHeart,
  Palette,
  ALargeSmall,
  QrCode,
  Share2,
  Check,
  Copy,
  X,
  LogOut,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { copyText } from '@/lib/clipboard'
import { useScrollRestore } from '@/lib/scroll-restore'
import { appConfig } from '@/lib/data/config'
import { currentUser } from '@/lib/data/user'
import {
  THEMES,
  FONT_SIZES,
  getTheme,
  applyTheme,
  getFontSize,
  applyFontSize,
  type ThemeId,
  type FontSizeId,
} from '@/lib/appearance'
import { Avatar } from '../avatar'
import { cn } from '@/lib/utils'

type Row = {
  label: string
  hint?: string
  to?: Parameters<ReturnType<typeof useNav>['push']>[0]
  Icon: typeof Bell
  onClick?: () => void
}

export function SettingsScreen() {
  const { push, back, reset } = useNav()
  const { showToast } = useToast()
  const [theme, setTheme] = useState<ThemeId>(getTheme())
  const [fontSize, setFontSize] = useState<FontSizeId>(getFontSize())
  const [showQr, setShowQr] = useState(false)
  const [copied, setCopied] = useState(false)
  const [logoutTarget, setLogoutTarget] = useState<"one" | "all" | null>(null)
  const logoutAllRef = useRef(false)

  const payUrl = `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`

  // POST /auth/logout · /auth/logout-all (mock) — retour à l'accueil public.
  const doLogout = () => {
    setLogoutTarget(null)
    showToast(
      logoutAllRef.current
        ? "Tout sesyon yo fèmen."
        : "Ou dekonekte.",
      "success",
    )
    reset("welcome")
  }

  const shareQr = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Peye m sou piYès', url: payUrl })
        return
      }
      throw new Error('no-share')
    } catch {
      const ok = await copyText(payUrl)
      if (ok) {
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      } else {
        showToast('Pa p pataje kounye a.', 'error')
      }
    }
  }

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: 'Kont',
      rows: [
        { Icon: Lock, label: 'Sekirite ak PIN', to: 'security' },
        { Icon: CreditCard, label: 'Bank ak MonCash', to: 'wallet' },
        { Icon: KeyRound, label: 'Kle peman (@tag, imèl…)', to: 'keys-management' },
        { Icon: Globe, label: 'Kle API · Open Banking', to: 'open-banking' },
        { Icon: SlidersHorizontal, label: 'Paramèt avanse', to: 'advanced' },
      ],
    },
    {
      title: 'Preferans',
      rows: [
        { Icon: Bell, label: 'Notifikasyon', to: 'notifications' },
        { Icon: Eye, label: 'Vi prive', to: 'privacy-settings' },
        { Icon: Shield, label: 'Paramèt notifikasyon', to: 'notifications-settings' },
      ],
    },
    {
      title: 'Sou piYès',
      rows: [
        { Icon: Info, label: 'Sou piYès', to: 'legal' },
        { Icon: FileText, label: 'Kondisyon yo', to: 'legal' },
        { Icon: UserCheck, label: 'Vi prive (règleman)', to: 'legal' },
        { Icon: HelpCircle, label: 'Èd ak sipò', to: 'help-center' },
        { Icon: Headset, label: 'Kontakte sipò', to: 'support' },
        { Icon: MessageSquareHeart, label: 'Fè yon fidbak', to: 'feedback' },
      ],
    },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt" onBack={back} />

      <div
        ref={useScrollRestore('settings')}
        className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-32"
      >
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Profile button */}
          <button
            onClick={() => push('profile-info')}
            className="flex w-full items-center gap-3 rounded-3xl border border-border/70 bg-card p-4 shadow-sm transition hover:bg-secondary active:scale-[0.98]"
          >
            <Avatar
              initials={currentUser.initials}
              color={currentUser.avatarColor}
              src={currentUser.avatarUrl}
              size="lg"
            />
            <div className="min-w-0 flex-1 text-left">
              <p className="font-extrabold leading-tight">{currentUser.fullName}</p>
              <p className="text-sm text-muted-foreground">{currentUser.tag}</p>
            </div>
            <ChevronRight className="size-5 text-muted-foreground" />
          </button>

          {/* Appearance */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Aparans
            </p>

            {/* QR button */}
            <button
              type="button"
              id="settings-qr"
              onClick={() => setShowQr(true)}
              className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <QrCode className="size-4.5" strokeWidth={2.1} />
              </span>
              <span className="flex-1 font-semibold">Kòd QR peman pèmanan</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>

            {/* Theme */}
            <div className="mt-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Palette className="size-4 text-muted-foreground" /> Tèm
              </p>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((t) => {
                  const on = theme === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id)
                        applyTheme(t.id)
                      }}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 transition-all active:scale-95',
                        on ? 'border-primary bg-primary/5' : 'border-transparent bg-secondary',
                      )}
                    >
                      <span
                        className="flex size-7 items-center justify-center rounded-full"
                        style={{ backgroundColor: t.swatch }}
                      >
                        {on ? <Check className="size-4 text-white drop-shadow" strokeWidth={3} /> : null}
                      </span>
                      <span className="text-[11px] font-bold">{t.label}</span>
                    </button>
                  )
                })}
              </div>
              <p id="settings-fontsize" className="mb-3 mt-5 flex items-center gap-2 text-sm font-semibold">
                <ALargeSmall className="size-4 text-muted-foreground" /> Gwosè tekswa
              </p>
              <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
                {FONT_SIZES.map((f) => {
                  const on = fontSize === f.id
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFontSize(f.id)
                        applyFontSize(f.id)
                      }}
                      className={cn(
                        'rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                        on
                          ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                          : 'text-muted-foreground hover:bg-muted',
                      )}
                    >
                      {f.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Groups */}
          {groups.map((group) => (
            <section key={group.title}>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </p>
              <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
                {group.rows.map((row, i) => {
                  const Icon = row.Icon
                  return (
                    <button
                      key={row.label}
                      onClick={() =>
                        row.onClick
                          ? row.onClick()
                          : row.to &&
                          push(row.to, {
                            legalType:
                              row.label === 'Kondisyon yo'
                                ? 'terms'
                                : row.label === 'Vi prive (règleman)'
                                  ? 'privacy'
                                  : 'about',
                          })
                      }
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-secondary active:bg-muted"
                      style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                    >
                      <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                        <Icon className="size-4.5" strokeWidth={2.1} />
                      </span>
                      <span className="flex-1 font-semibold">{row.label}</span>
                      {row.hint && <span className="text-sm text-muted-foreground">{row.hint}</span>}
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </button>
                  )
                })}
              </div>
            </section>
          ))}

          {/* Logout */}
          <button
            id="settings-logout"
            onClick={() => {
              logoutAllRef.current = false
              setLogoutTarget("one")
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-destructive/8 py-3.5 font-bold text-destructive transition active:scale-[0.98]"
          >
            <LogOut className="size-4" />
            Dekonekte
          </button>
          <button
            onClick={() => {
              logoutAllRef.current = true
              setLogoutTarget("all")
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-secondary py-3.5 text-sm font-semibold text-muted-foreground transition active:scale-[0.98]"
          >
            <LogOut className="size-4" />
            Dekonekte tout sesyon
          </button>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            {appConfig.appName} · vèsyon {appConfig.version}
          </p>
        </div>
      </div>

      {/* Logout confirmation modal */}
      {logoutTarget ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setLogoutTarget(null)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <LogOut className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">
                {logoutTarget === "all"
                  ? "Fèmen tout sesyon yo?"
                  : "Dekonekte?"}
              </h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                {logoutTarget === "all"
                  ? "Ou ap dekonekte sou tout aparèy konesi kont ou a."
                  : "Ou pral bezwen konekte ankò pou sèvi ak kont ou."}
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={doLogout}
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-destructive text-base font-bold text-white shadow-lg shadow-destructive/25 transition-all active:scale-[0.97]"
                >
                  Wi, {logoutTarget === "all" ? "fèmen tout" : "dekonekte"}
                </button>
                <button
                  type="button"
                  onClick={() => setLogoutTarget(null)}
                  className="flex h-14 w-full items-center justify-center rounded-2xl bg-secondary text-base font-bold transition-all active:scale-[0.97]"
                >
                  Anile
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* QR modal */}
      {showQr && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowQr(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative flex w-full max-w-md flex-col items-center rounded-[2rem] bg-card p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowQr(false)}
              aria-label="Fèmen"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-secondary transition hover:bg-muted active:scale-90"
            >
              <X className="size-4" />
            </button>
            <h2 className="text-lg font-extrabold">Kòd QR ou</h2>
            <p className="mt-1 text-center text-xs text-muted-foreground">
              Lòt moun ka scanne l pou voye w lajan dirèkteman.
            </p>
            <div className="mt-5 rounded-3xl bg-white p-4 shadow-inner">
              <QRCodeSVG value={payUrl} size={176} fgColor="#1e2430" bgColor="#ffffff" level="M" />
            </div>
            <p className="mt-3 font-mono text-sm font-bold text-primary">{currentUser.tag}</p>
            <button
              type="button"
              onClick={shareQr}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.97]"
            >
              {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
              {copied ? 'Lyen an kopye!' : 'Pataje kòd la'}
            </button>
            {!copied && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyText(payUrl)
                  showToast(
                    ok ? 'Lyen peman an kopye!' : 'Kopi pa reyisi.',
                    ok ? 'success' : 'error',
                  )
                }}
                className="mt-2 flex items-center gap-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <Copy className="size-3.5" /> Kopye lyen an
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}