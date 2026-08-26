// components/piyes/screens/home.tsx
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Store,
  Sparkles,
  CalendarClock,
  TicketPercent,
  Globe,
  ArrowLeftRight,
  ArrowDownToLine,
  ScanLine,
  BarChart3,
  PhoneCall,
  Link2,
  Mic,
  Smartphone,
  Search,
  Calculator,
  BadgeCheck,
  CreditCard,
  QrCode,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { Avatar } from '../avatar'
import { TransactionRow } from '../transaction-row'
import { GlobalSearchPanel } from '../global-search'
import { PasteLinkSheet } from '../paste-link-sheet'
import { VoiceActionModal } from '../voice-action-modal'
import { useNav } from '../navigation'
import type { ScreenName } from '../navigation'
import { useToast } from '../toast'
import { PullToRefresh } from '../pull-to-refresh'
import { currentUser } from '@/lib/data/user'
import { contacts } from '@/lib/data/contacts'
import { transactions } from '@/lib/data/transactions'
import { notifications } from '@/lib/data/notifications'
import { linkedAccounts } from '@/lib/data/banks'
import { promotions } from '@/lib/data/promotions'
import { formatShortHTG } from '@/lib/format'
import { AutoScaleText } from '../auto-scale-text'
import { onDataChange } from '@/lib/sync'
import { cn } from '@/lib/utils'

type AccountKind = 'piyes' | 'moncash' | 'bank'
type AccountView = { id: string; name: string; balance: number; kind: AccountKind }

// === ACTIONS RAPIDES — dynamiques selon le compte sélectionné (port v0) ===
type QuickAction = {
  key: string
  label: string
  icon: typeof ArrowUpRight
  screen: ScreenName
  /** Payload additionnel (accountId du compte lié concerné) */
  withAccount?: boolean
}

const quickActionsByKind: Record<AccountKind, QuickAction[]> = {
  piyes: [
    { key: 'send', label: 'Voye', icon: ArrowUpRight, screen: 'send' },
    { key: 'request', label: 'Mande', icon: ArrowDownLeft, screen: 'request-payment' },
    { key: 'deposit', label: 'Depo', icon: Plus, screen: 'deposit' },
    { key: 'services', label: 'Sèvis', icon: Store, screen: 'services-market' },
  ],
  moncash: [
    { key: 'history', label: 'Istwa', icon: BarChart3, screen: 'bank-history', withAccount: true },
    { key: 'recharge', label: 'Rechaj', icon: Sparkles, screen: 'mobile-recharge', withAccount: true },
    { key: 'interbank', label: 'Entèbank', icon: ArrowLeftRight, screen: 'interbank-transfer', withAccount: true },
    { key: 'deposit', label: 'Depo', icon: Plus, screen: 'deposit', withAccount: true },
  ],
  bank: [
    { key: 'history', label: 'Istwa', icon: BarChart3, screen: 'bank-history', withAccount: true },
    { key: 'interbank', label: 'Vireman', icon: ArrowLeftRight, screen: 'interbank-transfer', withAccount: true },
    { key: 'recharge', label: 'Rechaj', icon: Sparkles, screen: 'mobile-recharge', withAccount: true },
    { key: 'deposit', label: 'Depo', icon: Plus, screen: 'deposit', withAccount: true },
  ],
}

const services = [
  { key: 'send2', label: 'Voye', icon: ArrowUpRight, screen: 'send' as const },
  { key: 'market', label: 'Sèvis', icon: Store, screen: 'services-market' as const },
  { key: 'recharge', label: 'Rechaj', icon: Sparkles, screen: 'mobile-recharge' as const },
  { key: 'request', label: 'Mande', icon: ArrowDownToLine, screen: 'request-payment' as const },
  { key: 'calc', label: 'Kalkilatris', icon: Calculator, screen: 'financial-tools' as const },
  { key: 'verify', label: 'Verifye resi', icon: BadgeCheck, screen: 'verification' as const },
  { key: 'cards', label: 'Kat vityèl', icon: CreditCard, screen: 'cards-hub' as const },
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
  const { showToast } = useToast()
  const [, bump] = useState(0)
  const refresh = () => {
    bump((n) => n + 1)
    showToast('Done yo aktualize!', 'success')
  }
  const [hidden, setHidden] = useState(
    () => localStorage.getItem('piyes-hide-balance') === '1',
  )
  const toggleHidden = () =>
    setHidden((h) => {
      localStorage.setItem('piyes-hide-balance', h ? '0' : '1')
      return !h
    })
  const [pasteOpen, setPasteOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // ── Sync-service : refresh auto + toast discret (une fois par minute max) ──
  const lastSyncToastRef = useRef(0)
  useEffect(() => {
    return onDataChange((e) => {
      bump((n) => n + 1)
      if (e.kind === 'transaction:completed' && Date.now() - lastSyncToastRef.current > 60_000) {
        lastSyncToastRef.current = Date.now()
        showToast(`Nouvo lajan: +${formatShortHTG(Number(e.meta?.amountHTG ?? 0))}`, 'success')
      }
    })
  }, [showToast])

  // === COMPTES (Tout, piYès, MC, UNI, SGB) ===
  const accounts: AccountView[] = [
    { id: 'wallet', name: 'piYès', balance: currentUser.balanceHTG, kind: 'piyes' as const },
    ...linkedAccounts.map((a) => ({
      id: a.id,
      name: a.shortName,
      balance: a.balanceHTG ?? 0,
      kind: a.kind,
    })),
  ]
  const [accountId, setAccountId] = useState('wallet')

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)
  const shownBalance =
    accountId === 'all' ? totalBalance : (accounts.find((a) => a.id === accountId)?.balance ?? 0)

  const unread = notifications.filter((n) => !n.isRead).length
  const favorites = contacts.filter((c) => c.favorite)

  // Carrousel promos
  const activePromos = useMemo(() => promotions.filter((p) => p.active).slice(0, 4), [])
  const [promoIdx, setPromoIdx] = useState(0)
  const [promoPaused, setPromoPaused] = useState(false)
  useEffect(() => {
    if (activePromos.length < 2 || promoPaused) return
    const i = setInterval(() => setPromoIdx((n) => (n + 1) % activePromos.length), 5000)
    return () => clearInterval(i)
  }, [activePromos.length, promoPaused])

  // Salutation
  useEffect(() => {
    try {
      const key = 'piyes-greeting-date'
      const today = new Date().toDateString()
      if (localStorage.getItem(key) === today) return
      localStorage.setItem(key, today)
    } catch { }
    const h = new Date().getHours()
    const greet = h < 12 ? 'Bonjou' : h < 18 ? 'Bòn aprèmidi' : 'Bonswa'
    const t = setTimeout(
      () => showToast(`${greet}, ${currentUser.fullName.split(' ')[0]}!`, 'info'),
      900,
    )
    return () => clearTimeout(t)
  }, [])

  const runService = (s: (typeof services)[number]) => {
    if ('screen' in s && s.screen) return push(s.screen)
    if (s.action === 'link') return setPasteOpen(true)
    if (s.action === 'voice') return setVoiceOpen(true)
    if (s.action === 'proximity')
      return showToast('N ap chèche itilizatè piYès pre ou… (pa disponib nan vèsyon demo a)', 'info')
  }

  const selectedKind: AccountKind = accounts.find((a) => a.id === accountId)?.kind ?? 'piyes'

  // Nom du compte sélectionné
  const selectedAccountName =
    accountId === 'all'
      ? 'Tout kont yo'
      : accounts.find((a) => a.id === accountId)?.name ?? 'piYès'

  // === Navigation vers l'envoi avec contact ===
  const handleContactPress = (contact: (typeof contacts)[0]) => {
    push('send-amount', { contact })
  }

  const handleNewContact = () => {
    push('send')
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar isHome={true} />

      <PullToRefresh onRefresh={refresh} restoreKey="home" className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-32">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* ===== HEADER ===== */}
          <div className="-mt-2 rounded-b-[32px] bg-primary px-6 pb-6 pt-4 text-primary-foreground shadow-lg shadow-primary/25">
            {/* Ligne avatar + nom + cloche + recherche */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Avatar cliquable vers le code QR */}
                <button
                  type="button"
                  onClick={() => push('my-qr-code')}
                  className="transition-transform active:scale-95"
                  aria-label="Kòd QR"
                >
                  <div className="pointer-events-none">
                    <Avatar
                      initials={currentUser.initials}
                      color={currentUser.avatarColor}
                      src={currentUser.avatarUrl}
                      size="md"
                    />
                  </div>
                </button>
                <div>
                  <p className="text-sm text-primary-foreground/70">Bonjou,</p>
                  <p className="text-lg font-bold">{currentUser.fullName.split(' ')[0]}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Rechèch"
                  className="flex size-11 items-center justify-center rounded-full bg-white/15 transition active:scale-90"
                >
                  <Search className="size-5" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => push('notifications')}
                  aria-label="Notifikasyon"
                  className="relative flex size-11 items-center justify-center rounded-full bg-white/15 transition active:scale-90"
                >
                  <Bell className="size-5" strokeWidth={2.2} />
                  {unread > 0 && (
                    <span className="absolute -top-1 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-extrabold text-white ring-2 ring-primary">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* === SÉLECTEUR DE COMPTES (Tout, piYès, MC, UNI, SGB) === */}
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
              {[{ id: 'all', name: 'Tout' }, ...accounts].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAccountId(a.id)}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all active:scale-95',
                    accountId === a.id
                      ? 'bg-white/20 text-white shadow-sm'
                      : 'bg-white/10 text-white/70 hover:bg-white/20',
                  )}
                >
                  {a.name}
                </button>
              ))}
            </div>

            {/* Balance */}
            <div className="mt-4">
              <p className="text-sm text-primary-foreground/70">
                {accountId === 'all' ? 'Balans tout kont yo' : `Balans ${selectedAccountName}`}
              </p>
              <div className="flex items-center gap-2">
                {selectedKind === 'moncash' && !hidden ? (
                  // Cas spécial MonCash (port v0) : solde privé → USSD
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-primary-foreground/80">
                      Balans prive pa disponib
                    </span>
                    <a
                      href="tel:*202#"
                      className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold transition active:scale-95"
                    >
                      <PhoneCall className="size-3.5" />
                      Konsilte via *202#
                    </a>
                  </div>
                ) : (
                  <span className="text-4xl font-bold tabular-nums">
                    {hidden ? (
                      ''
                    ) : (
                      <AutoScaleText maxFontSize={36} minFontSize={18}>
                        {formatShortHTG(shownBalance)}
                      </AutoScaleText>
                    )}
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleHidden}
                  aria-label={hidden ? 'Montre' : 'Kache'}
                  className="ml-1 flex size-7 items-center justify-center rounded-full bg-white/15 transition active:scale-90"
                >
                  {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {/* Barre de répartition (vue agrégée) */}
            {accountId === 'all' && accounts.length > 1 && (
              <div className="mt-3">
                <div className="flex h-1.5 overflow-hidden rounded-full bg-white/15">
                  {accounts.map((a, i) => (
                    <div
                      key={a.id}
                      style={{
                        width: `${totalBalance ? Math.max((a.balance / totalBalance) * 100, 2) : 0}%`,
                      }}
                      className={cn(
                        i % 5 === 0 && 'bg-white',
                        i % 5 === 1 && 'bg-accent',
                        i % 5 === 2 && 'bg-chart-3',
                        i % 5 === 3 && 'bg-chart-4',
                        i % 5 === 4 && 'bg-chart-5',
                      )}
                    />
                  ))}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                  {accounts.slice(0, 4).map((a, i) => (
                    <span key={a.id} className="flex items-center gap-1 text-[10px] font-semibold">
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          i % 5 === 0 && 'bg-white',
                          i % 5 === 1 && 'bg-accent',
                          i % 5 === 2 && 'bg-chart-3',
                          i % 5 === 3 && 'bg-chart-4',
                          i % 5 === 4 && 'bg-chart-5',
                        )}
                      />
                      {a.name} · {Math.round(totalBalance ? (a.balance / totalBalance) * 100 : 0)}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* ===== ACTIONS RAPIDES — selon le compte sélectionné ===== */}
            <div className="mt-5 grid grid-cols-4 gap-3">
              {(quickActionsByKind[
                accounts.find((a) => a.id === accountId)?.kind ?? 'piyes'
              ] ?? quickActionsByKind.piyes).map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() =>
                    push(
                      a.screen,
                      a.withAccount
                        ? a.screen === 'interbank-transfer'
                          ? { bankId: accountId }
                          : { accountId }
                        : {},
                    )
                  }
                  className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/10 py-3 transition hover:bg-white/20 active:scale-95"
                >
                  <a.icon className="size-5" strokeWidth={2.2} />
                  <span className="text-xs font-semibold">{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ===== CARROUSEL PROMOS ===== */}
          {activePromos.length > 0 && (
            <div className="px-5">
              <button
                type="button"
                onClick={() => push('promotions')}
                onTouchStart={() => setPromoPaused(true)}
                onTouchEnd={() => setPromoPaused(false)}
                aria-label="Pwomosyon"
                className="block w-full overflow-hidden rounded-2xl border border-accent/20 bg-accent/10 p-4 text-left shadow-sm transition hover:bg-accent/20 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  <TicketPercent className="size-5 text-accent" />
                  <p className="text-sm font-extrabold text-foreground">
                    {activePromos[promoIdx]?.title}
                  </p>
                </div>
                <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                  {activePromos[promoIdx]?.subtitle}
                </p>
                <div className="mt-2 flex gap-1.5">
                  {activePromos.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1 rounded-full transition-all duration-500',
                        i === promoIdx ? 'w-5 bg-accent' : 'w-1.5 bg-accent/30',
                      )}
                    />
                  ))}
                </div>
              </button>
            </div>
          )}

          {/* ===== SERVICES ===== */}
          {/* DO NOT ERASE THIS SECTION. INTENTIONNALLY PUT IN COMMENT */}
          {/* <div className="mt-6 px-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Sèvis ak peman</h2>
            <button
              type="button"
              onClick={() => push('services-market')}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Tout sèvis
            </button>
          </div>
          <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto pb-1">
            {services.slice(0, 8).map((s) => (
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
        </div> */}

          {/* ===== FAVORIS (Voye rapid) ===== */}
          <div className="px-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">Voye rapid</h2>
              <button
                type="button"
                onClick={() => push('send')}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Tout kontak
              </button>
            </div>
            <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={handleNewContact}
                className="flex w-16 shrink-0 flex-col items-center gap-2"
              >
                <span className="flex size-14 items-center justify-center rounded-full border-2 border-dashed border-border/70 text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                  <Plus className="size-6" />
                </span>
                <span className="w-full truncate text-center text-xs font-medium text-muted-foreground">
                  Nouvo
                </span>
              </button>
              {favorites.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleContactPress(c)}
                  className="flex w-16 shrink-0 flex-col items-center gap-2 transition-transform active:scale-95"
                >
                  <div className="pointer-events-none">
                    <Avatar initials={c.initials} color={c.avatarColor} src={c.avatarUrl} size="lg" />
                  </div>
                  <span className="w-full truncate text-center text-xs font-medium pointer-events-none">
                    {c.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ===== HISTORIQUE ===== */}
          <div className="px-5 pb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">Dènye aktivite</h2>
              <button
                type="button"
                onClick={() => goTab('activity')}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Wè tout
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {transactions.slice(0, 5).map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          </div>
        </div>
      </PullToRefresh>

      <TabBar active="home" />

      {pasteOpen && <PasteLinkSheet onClose={() => setPasteOpen(false)} />}
      {voiceOpen && <VoiceActionModal onClose={() => setVoiceOpen(false)} />}
      {searchOpen && <GlobalSearchPanel onClose={() => setSearchOpen(false)} />}
    </div>
  )
}