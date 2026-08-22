'use client'

import { useState } from 'react'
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
  Calculator,
  Globe,
  SlidersHorizontal,
  BadgeCheck,
  Headset,
  MessageSquareHeart,
  Palette,
  ALargeSmall,
  QrCode,
  Share2,
  Check,
  Copy,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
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
  const { push } = useNav()
  const { showToast } = useToast()
  const [theme, setTheme] = useState<ThemeId>(getTheme())
  const [fontSize, setFontSize] = useState<FontSizeId>(getFontSize())
  const [showQr, setShowQr] = useState(false)
  const [copied, setCopied] = useState(false)

  const payUrl = `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`

  const shareQr = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Peye m sou piYès', url: payUrl })
        return
      }
      throw new Error('no-share')
    } catch {
      try {
        await navigator.clipboard?.writeText(payUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      } catch {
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
        { Icon: KeyRound, label: 'Kle peman', to: 'keys-management' },
        { Icon: Shield, label: 'Jere kle idantite', to: 'keys-settings' },
        { Icon: Globe, label: 'Kle API · Open Banking', to: 'open-banking' },
      ],
    },
    {
      title: 'Zouti',
      rows: [
        { Icon: Calculator, label: 'Zouti finansye', to: 'financial-tools' },
        { Icon: BadgeCheck, label: 'Verifye yon resi', to: 'verification' },
        { Icon: CreditCard, label: 'Kat vityèl', to: 'cards-hub' },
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
        { Icon: HelpCircle, label: '�^d ak sipò', to: 'help-center' },
        { Icon: Headset, label: 'Kontakte sipò', to: 'support' },
        { Icon: MessageSquareHeart, label: 'Fè yon fidbak', to: 'feedback' },
      ],
    },
  ]

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <button
          onClick={() => push('profile-info')}
          className="flex w-full items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-border transition active:scale-[0.98]"
        >
          <Avatar initials={currentUser.initials} color={currentUser.avatarColor} src={currentUser.avatarUrl} size="lg" />
          <div className="min-w-0 flex-1 text-left">
            <p className="font-extrabold leading-tight">{currentUser.fullName}</p>
            <p className="text-sm text-muted-foreground">{currentUser.tag}</p>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>

        {/* ---------------------------------------------- Apparence */}
        <h2 className="mt-6 mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Aparans
        </h2>

        {/* QR permanent du tag �?" v0 Settings QRCodeSVG */}
        <button
          type="button"
          onClick={() => setShowQr(true)}
          className="flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <QrCode className="size-4.5" strokeWidth={2.1} />
          </span>
          <span className="flex-1 font-semibold">Kòd QR peman pèmanan</span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>

        {/* Thème */}
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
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

          <p className="mb-3 mt-5 flex items-center gap-2 text-sm font-semibold">
            <ALargeSmall className="size-4 text-muted-foreground" /> Gwosè tekswa
          </p>
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary p-1.5">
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
                    'rounded-xl py-2.5 text-xs font-bold transition-all',
                    on ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                  )}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </div>

        {groups.map((group) => (
          <div key={group.title} className="mt-6">
            <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {group.title}
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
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
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                    style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Icon className="size-4.5" strokeWidth={2.1} />
                    </span>
                    <span className="flex-1 font-semibold">{row.label}</span>
                    {row.hint ? <span className="text-sm text-muted-foreground">{row.hint}</span> : null}
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          {appConfig.appName} · vèsyon {appConfig.version}
        </p>
      </div>

      {/* ------------------------------------------------ QR modal */}
      {showQr ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowQr(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative flex w-full flex-col items-center rounded-[2rem] bg-card p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowQr(false)}
              aria-label="Fèmen"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-secondary"
            >
              <X className="size-4" />
            </button>
            <h2 className="text-lg font-extrabold">Kòd QR ou</h2>
            <p className="mt-1 text-center text-xs text-muted-foreground">
              Lòt moun ka scanne l pou voye w lajan dirèkteman.
            </p>
            <div className="mt-5 rounded-3xl bg-white p-4 shadow-inner">
              <QRCodeSVG
                value={payUrl}
                size={176}
                fgColor="#1e2430"
                bgColor="#ffffff"
                level="M"
              />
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
            {!copied ? (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard?.writeText(payUrl)
                    showToast('Lyen peman an kopye!', 'success')
                  } catch {
                    showToast('Kopi pa reyisi.', 'error')
                  }
                }}
                className="mt-2 flex items-center gap-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <Copy className="size-3.5" /> Kopye lyen an
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
