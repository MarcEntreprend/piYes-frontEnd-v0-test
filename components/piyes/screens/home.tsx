'use client'

import { useState } from 'react'
import {
  Bell,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Landmark,
  Sparkles,
  Store,
  CalendarClock,
  TicketPercent,
  Globe,
  ArrowLeftRight,
  ArrowDownToLine,
  ScanLine,
  Link2,
  Mic,
  Smartphone,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { Avatar } from '../avatar'
import { TransactionRow } from '../transaction-row'
import { PasteLinkSheet } from '../paste-link-sheet'
import { VoiceActionModal } from '../voice-action-modal'
import { useNav } from '../navigation'
import { currentUser } from '@/lib/data/user'
import { contacts } from '@/lib/data/contacts'
import { transactions } from '@/lib/data/transactions'
import { notifications } from '@/lib/data/notifications'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const quickActions = [
  { key: 'send', label: 'Voye', icon: ArrowUpRight, screen: 'send' as const },
  { key: 'receive', label: 'Resevwa', icon: ArrowDownLeft, screen: 'receive' as const },
  { key: 'deposit', label: 'Depo', icon: Plus, screen: 'deposit' as const },
  { key: 'withdraw', label: 'Retrè', icon: Landmark, screen: 'wallet' as const },
]

const services = [
  { key: 'send2', label: 'Voye', icon: ArrowUpRight, screen: 'send' as const },
  { key: 'market', label: 'Sèvis', icon: Store, screen: 'services-market' as const },
  { key: 'recharge', label: 'Rechaj', icon: Sparkles, screen: 'mobile-recharge' as const },
  { key: 'request', label: 'Mande', icon: ArrowDownToLine, screen: 'request-payment' as const },
  { key: 'intl', label: 'Entènasyonal', icon: Globe, screen: 'international-providers' as const },
  { key: 'qr', label: 'Li QR', icon: ScanLine, screen: 'scan' as const },
  { key: 'link', label: 'Kole lyen', icon: Link2, action: 'link' as const },
  { key: 'voice', label: 'Vwa', icon: Mic, action: 'voice' as const },
  { key: 'bank', label: 'Bank', icon: ArrowLeftRight, screen: 'interbank-transfer' as const },
  { key: 'plan', label: 'Planifye', icon: CalendarClock, screen: 'scheduled-payments' as const },
  { key: 'promo', label: 'Pwomosyon', icon: TicketPercent, screen: 'promotions' as const },
  {
    key: 'proximity',
    label: 'Pwoksimite',
    icon: Smartphone,
    action: 'proximity' as const,
  },
] as const

export function HomeScreen() {
  const { push, goTab } = useNav()
  const [hidden, setHidden] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const favorites = contacts.filter((c) => c.favorite)
  const unread = notifications.filter((n) => n.unread).length

  const runService = (
    s: (typeof services)[number],
  ) => {
    if ('screen' in s && s.screen) return push(s.screen)
    if (s.action === 'link') return setPasteOpen(true)
    if (s.action === 'voice') return setVoiceOpen(true)
    if (s.action === 'proximity')
      return window.alert('N ap chèche itilizatè piYès pre ou… (pa disponib nan vèsyon demo a)')
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3">
          <div className="flex items-center gap-3">
            <Avatar initials={currentUser.initials} color={currentUser.avatarColor} src={currentUser.avatarUrl} size="md" />
            <div>
              <p className="text-sm text-muted-foreground">Bonjou,</p>
              <p className="text-[15px] font-bold leading-tight">
                {currentUser.fullName.split(' ')[0]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => push('notifications')}
            aria-label="Notifikasyon"
            className="relative flex size-11 items-center justify-center rounded-full bg-secondary transition-colors hover:bg-muted active:scale-90"
          >
            <Bell className="size-5" strokeWidth={2.2} />
            {unread > 0 ? (
              <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-accent ring-2 ring-card" />
            ) : null}
          </button>
        </div>

        {/* Balance card */}
        <div className="px-5">
          <div className="animate-rise overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/25">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-primary-foreground/80">Balans total</p>
              <button
                type="button"
                onClick={() => setHidden((h) => !h)}
                aria-label={hidden ? 'Montre balans' : 'Kache balans'}
                className="flex size-8 items-center justify-center rounded-full bg-white/15 transition-transform active:scale-90"
              >
                {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className="mt-2 text-[2.5rem] font-extrabold leading-none tracking-tight tabular-nums">
              {hidden ? '•••••••' : formatShortHTG(currentUser.balanceHTG)}
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {currentUser.tag}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Sparkles className="size-3.5" /> Verifye
              </span>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-5 grid grid-cols-4 gap-2 px-5">
          {quickActions.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => (a.screen === 'wallet' ? goTab('wallet') : push(a.screen))}
              className="flex flex-col items-center gap-2 rounded-2xl py-2 transition-transform active:scale-95"
            >
              <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors hover:bg-primary/10">
                <a.icon className="size-6" strokeWidth={2.2} />
              </span>
              <span className="text-xs font-semibold">{a.label}</span>
            </button>
          ))}
        </div>

        {/* Services */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-5">
            <h2 className="text-base font-bold">Sèvis ak peman</h2>
            <button
              type="button"
              onClick={() => push('services-market')}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Tout sèvis
            </button>
          </div>
          <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto px-5 pb-1">
            {services.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => runService(s)}
                className="flex w-16 shrink-0 flex-col items-center gap-2 transition-transform active:scale-95"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors hover:bg-primary/10">
                  <s.icon className="size-6" strokeWidth={2.2} />
                </span>
                <span className="w-full truncate text-center text-xs font-medium">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Favorites */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-5">
            <h2 className="text-base font-bold">Voye rapid</h2>
            <button
              type="button"
              onClick={() => push('send')}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Tout kontak
            </button>
          </div>
          <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto px-5 pb-1">
            <button
              type="button"
              onClick={() => push('send')}
              className="flex w-16 shrink-0 flex-col items-center gap-2"
            >
              <span className="flex size-14 items-center justify-center rounded-full border-2 border-dashed border-input text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                <Plus className="size-6" />
              </span>
              <span className="w-full truncate text-center text-xs font-medium text-muted-foreground">
                Nouvo
              </span>
            </button>
            {favorites.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => push('send-amount', { contact: c })}
                className="flex w-16 shrink-0 flex-col items-center gap-2 transition-transform active:scale-95"
              >
                <Avatar initials={c.initials} color={c.avatarColor} src={c.avatarUrl} size="lg" />
                <span className="w-full truncate text-center text-xs font-medium">
                  {c.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent transactions */}
        <div className="mt-6 px-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Dènye aktivite</h2>
            <button
              type="button"
              onClick={() => goTab('activity')}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Wè tout
            </button>
          </div>
          <div className="mt-2 rounded-3xl bg-card p-2 shadow-sm ring-1 ring-border">
            {transactions.slice(0, 4).map((tx, i) => (
              <div key={tx.id}>
                <TransactionRow tx={tx} />
                {i < 3 ? <div className={cn('mx-4 h-px bg-border/70')} /> : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <TabBar active="home" />

      {pasteOpen ? <PasteLinkSheet onClose={() => setPasteOpen(false)} /> : null}
      {voiceOpen ? <VoiceActionModal onClose={() => setVoiceOpen(false)} /> : null}
    </div>
  )
}
