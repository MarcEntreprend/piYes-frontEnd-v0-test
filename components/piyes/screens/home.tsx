'use client'

import { useEffect, useMemo, useState } from 'react'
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
  Search,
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
import { linkedAccounts } from '@/lib/data/banks'
import { promotions } from '@/lib/data/promotions'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

type AccountView = { id: string; name: string; balance: number }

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
  { key: 'proximity', label: 'Pwoksimite', icon: Smartphone, action: 'proximity' as const },
] as const

export function HomeScreen() {
  const { push, goTab } = useNav()
  const [hidden, setHidden] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  // Switcher multi-comptes (v0 Dashboard) : bous piYès + comptes liés + « Tout ».
  const accounts: AccountView[] = useMemo(
    () => [
      { id: 'wallet', name: 'piYès', balance: currentUser.balanceHTG },
      ...linkedAccounts.map((a) => ({
        id: a.id,
        name: a.shortName,
        balance: a.balanceHTG ?? 0,
      })),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [accountId, setAccountId] = useState('wallet')

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)
  const shownBalance =
    accountId === 'all' ? totalBalance : (accounts.find((a) => a.id === accountId)?.balance ?? 0)

  // Carrousel promos — rotation 5 s (v0).
  const activePromos = useMemo(() => promotions.filter((p) => p.active).slice(0, 4), [])
  const [promoIdx, setPromoIdx] = useState(0)
  useEffect(() => {
    if (activePromos.length < 2) return
    const i = setInterval(() => setPromoIdx((n) => (n + 1) % activePromos.length), 5000)
    return () => clearInterval(i)
  }, [activePromos.length])

  // Recherche globale : écrans + contacts + transactions.
  const results = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    if (!q) return null
    return {
      screens: [
        { label: 'Voye lajan', to: 'send' as const },
        { label: 'Depo', to: 'deposit' as const },
        { label: 'Kat vityèl', to: 'cards-hub' as const },
        { label: 'Zouti finansye', to: 'financial-tools' as const },
        { label: 'Open Banking', to: 'open-banking' as const },
      ].filter((s) => s.label.toLowerCase().includes(q)),
      contacts: contacts.filter(
        (c) => c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q),
      ),
      txs: transactions.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 3),
    }
  }, [searchQ])

  const favorites = contacts.filter((c) => c.favorite)
  const unread = notifications.filter((n) => n.unread).length

  const runService = (s: (typeof services)[number]) => {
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
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Rechèch"
            className={cn(
              'flex size-11 items-center justify-center rounded-full transition-colors active:scale-90',
              searchOpen ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-muted',
            )}
          >
            <Search className="size-5" strokeWidth={2.2} />
          </button>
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

        {/* Panneau recherche globale (v0 SearchResultsPanel) */}
        {searchOpen && results ? (
          <div className="animate-rise mx-5 rounded-2xl bg-card p-3 shadow-lg ring-1 ring-border">
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Chèche kontak, tranzaksyon, paj…"
              className="h-10 w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/60"
            />
            <div className="mt-1 max-h-72 space-y-0.5 overflow-y-auto">
              {results.screens.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQ(''); push(s.to) }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-semibold transition hover:bg-secondary"
                >
                  <Search className="size-4 text-muted-foreground" /> {s.label}
                </button>
              ))}
              {results.contacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQ(''); push('contact-detail', { contact: c }) }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-secondary"
                >
                  <Avatar initials={c.initials} color={c.avatarColor} src={c.avatarUrl} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.tag}</span>
                </button>
              ))}
              {results.txs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQ(''); push('transaction', { transactionId: t.id }) }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-secondary"
                >
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-sm">{t.title}</span>
                  <span className="text-xs font-bold tabular-nums text-muted-foreground">
                    {formatShortHTG(t.amountHTG)}
                  </span>
                </button>
              ))}
              {!results.screens.length && !results.contacts.length && !results.txs.length ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Pa gen rezilta.</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Account switcher pills (v0 multi-comptes) */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5">
          {[{ id: 'all', name: 'Tout' }, ...accounts].map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAccountId(a.id)}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95',
                accountId === a.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-secondary text-secondary-foreground hover:bg-muted',
              )}
            >
              {a.name}
            </button>
          ))}
        </div>

        {/* Balance card */}
        <div className="mt-3 px-5">
          <div className="animate-rise overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/25">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-primary-foreground/80">
                {accountId === 'all' ? 'Balans tout kont yo' : `Balans ${accounts.find((a) => a.id === accountId)?.name ?? ''}`}
              </p>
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
              {hidden ? '•••••••' : formatShortHTG(shownBalance)}
            </p>

            {/* Barre de répartition (vue agrégée) */}
            {accountId === 'all' ? (
              <div className="mt-4">
                <div className="flex h-2 overflow-hidden rounded-full bg-white/15">
                  {accounts.map((a, i) => (
                    <div
                      key={a.id}
                      style={{
                        width: `${totalBalance ? Math.max((a.balance / totalBalance) * 100, 2) : 0}%`,
                      }}
                      className={cn(
                        i % 5 === 0 && 'bg-white',
                        i % 5 === 1 && 'bg-accent',
                        i % 5 === 2 && 'bg-[var(--chart-3)]',
                        i % 5 === 3 && 'bg-[var(--chart-4)]',
                        i % 5 === 4 && 'bg-[var(--chart-5)]',
                      )}
                    />
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {accounts.map((a, i) => (
                    <span key={a.id} className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          i % 5 === 0 && 'bg-white',
                          i % 5 === 1 && 'bg-accent',
                          i % 5 === 2 && 'bg-[var(--chart-3)]',
                          i % 5 === 3 && 'bg-[var(--chart-4)]',
                          i % 5 === 4 && 'bg-[var(--chart-5)]',
                        )}
                      />
                      {a.name} ·{' '}
                      {Math.round(totalBalance ? (a.balance / totalBalance) * 100 : 0)}%
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-5 flex items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {currentUser.tag}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Sparkles className="size-3.5" /> Verifye
              </span>
            </div>
          </div>

          {/* Carrousel promos auto-rotatif */}
          {activePromos.length > 0 ? (
            <button
              type="button"
              onClick={() => push('promotions')}
              className="relative mt-3 block w-full overflow-hidden rounded-2xl bg-gradient-to-r from-accent to-accent/70 p-4 text-left text-accent-foreground shadow-lg transition active:scale-[0.98]"
            >
              <p className="text-sm font-extrabold">{activePromos[promoIdx]?.title}</p>
              <p className="mt-0.5 line-clamp-1 text-xs text-accent-foreground/85">
                {activePromos[promoIdx]?.subtitle}
              </p>
              <div className="mt-2 flex gap-1.5">
                {activePromos.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'h-1 rounded-full transition-all duration-500',
                      i === promoIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/40',
                    )}
                  />
                ))}
              </div>
            </button>
          ) : null}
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
