'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Plus,
  Eye,
  EyeOff,
  Snowflake,
  Trash2,
  ArrowUpRight,
  Wallet,
  Settings2,
  HelpCircle,
  Check,
  ChevronDown,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { SecurePinSheet } from '../secure-pin-sheet'
import { useToast } from '../toast'
import { useNav } from '../navigation'
import { virtualCards } from '@/lib/data/cards'
import { mockCardColors } from '@/data'
import type { VirtualCard } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CardsHubScreen() {
  const { push } = useNav()
  const [cards, setCards] = useState<VirtualCard[]>(() => {
    // Persistance localStorage — les cartes survivent au refresh.
    try {
      const saved = JSON.parse(localStorage.getItem('piyes-cards') ?? '[]') as VirtualCard[]
      return saved.length > 0 ? saved : virtualCards
    } catch {
      return virtualCards
    }
  })
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState<string | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [addOpen, setAddOpen] = useState<1 | 2 | 3 | null>(null)
  const [newName, setNewName] = useState('')
  const [colorToken, setColorToken] = useState(mockCardColors[0].token)
  const carouselRef = useRef<HTMLDivElement>(null)

  const card = cards[index]

  // Persistance à chaque mutation.
  useEffect(() => {
    try {
      localStorage.setItem('piyes-cards', JSON.stringify(cards))
    } catch {
      /* noop */
    }
  }, [cards])

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [showRevealPin, setShowRevealPin] = useState(false)
  const { showToast } = useToast()

  const toggleFreeze = (id: string) => {
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, frozen: !c.frozen } : c)))
  }

  const removeCard = (id: string) => {
    const next = cards.filter((c) => c.id !== id)
    setCards(next)
    setConfirmDelete(null)
    if (next.length === 0) return
    setIndex((i) => Math.min(i, next.length - 1))
  }

  const createCard = () => {
    const color = mockCardColors.find((c) => c.token === colorToken) ?? mockCardColors[0]
    const created: VirtualCard = {
      id: `card_${Date.now()}`,
      kind: 'multi',
      nameOnCard: newName.trim() || 'Kat mwen',
      lastFour: String(1000 + Math.floor(Math.random() * 9000)),
      expiry: '09/29',
      cvv: String(100 + Math.floor(Math.random() * 900)),
      frozen: false,
      colorToken: color.token === 'chart-1' ? 'primary' : color.token,
      brand: 'piyes',
      createdAt: new Date().toISOString(),
    }
    setCards((cs) => [...cs, created])
    setIndex(cards.length)
    setAddOpen(null)
    setNewName('')
  }

  const onCarouselScroll = () => {
    const el = carouselRef.current
    if (!el) return
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  const actions = card
    ? [
      {
        key: 'reveal',
        label: revealed === card.id ? 'Kache done' : 'Wè done',
        icon: revealed === card.id ? EyeOff : Eye,
        onClick: () => {
          if (revealed === card.id) {
            setRevealed(null)
          } else {
            // Conformité fintech : PIN requis pour révéler les données.
            setShowRevealPin(true)
          }
        },
      },
      {
        key: 'freeze',
        label: card.frozen ? 'Degiele' : 'Giele',
        icon: Snowflake,
        onClick: () => toggleFreeze(card.id),
      },
      {
        key: 'delete',
        label: 'Efase',
        icon: Trash2,
        onClick: () => setConfirmDelete(card.id),
      },
      {
        key: 'topup',
        label: 'Ajoute lajan',
        icon: Wallet,
        onClick: () => push('deposit'),
      },
      {
        key: 'transfer',
        label: 'Transfè',
        icon: ArrowUpRight,
        onClick: () => push('send'),
      },
      {
        key: 'settings',
        label: 'Konfigirasyon',
        icon: Settings2,
        onClick: () => push('support'),
      },
    ]
    : []

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kat mwen yo"
        right={
          <button
            type="button"
            onClick={() => push('help-center')}
            aria-label="Èd"
            className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
          >
            <HelpCircle className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      <div className="no-scrollbar flex-1 overflow-y-auto pb-8">
        {/* Carousel */}
        <div
          ref={carouselRef}
          onScroll={onCarouselScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto px-5"
        >
          {cards.map((c) => (
            <div key={c.id} className="w-full shrink-0 snap-center px-1">
              <CardVisual
                card={c}
                revealed={revealed === c.id}
                onClick={() => setDetailsOpen((o) => !o)}
              />
            </div>
          ))}
          <div className="w-full shrink-0 snap-center px-1">
            <button
              type="button"
              onClick={() => setAddOpen(1)}
              className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
                <Plus className="size-7" />
              </span>
              <span className="text-sm font-bold">Nouvo kat vityèl</span>
            </button>
          </div>
        </div>

        {/* Dots */}
        <div className="mt-4 flex justify-center gap-1.5">
          {[...cards, null].map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i === index ? 'w-6 bg-primary' : 'w-1.5 bg-input',
              )}
            />
          ))}
        </div>

        {/* Quick actions */}
        {card ? (
          <div className="mt-6 grid grid-cols-3 gap-2 px-5">
            {actions.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={a.onClick}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl bg-card py-4 ring-1 ring-border transition active:scale-95',
                  a.key === 'delete' && 'text-destructive',
                  a.key === 'freeze' && card.frozen && 'text-primary',
                )}
              >
                <a.icon className="size-5" strokeWidth={2.2} />
                <span className="px-1 text-center text-[11px] font-bold leading-tight">{a.label}</span>
              </button>
            ))}
          </div>
        ) : null}

        {/* Details accordion */}
        {card ? (
          <div className="mx-5 mt-5 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <button
              type="button"
              onClick={() => setDetailsOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <span className="font-bold">Detay kat la</span>
              <ChevronDown
                className={cn('size-5 text-muted-foreground transition-transform', detailsOpen && 'rotate-180')}
              />
            </button>
            {detailsOpen ? (
              <div className="divide-y divide-border border-t border-border px-4">
                <Row label="Titilè" value={card.nameOnCard} />
                <Row label="Nimewo" value={`•••• •••• •••• ${revealed === card.id ? card.lastFour : '••••'}`} />
                <Row label="Ekspirasyon" value={revealed === card.id ? card.expiry : '••/••'} />
                <Row label="CVV" value={revealed === card.id ? card.cvv : '•••'} />
                <Row label="Tip" value={card.kind === 'temp' ? 'Tanporè 24h' : 'Vityèl multi-usage'} />
                <Row label="Estati" value={card.frozen ? 'Giele' : 'Aktif'} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* PIN requis pour révéler les données sensibles (conformité fintech) */}
      {showRevealPin && card ? (
        <SecurePinSheet
          sub="Pou wè done sensib kat la"
          onSuccess={() => {
            setShowRevealPin(false)
            setRevealed(card.id)
          }}
          onClose={() => setShowRevealPin(false)}
          onError={(m) => showToast(m, 'error')}
        />
      ) : null}

      {/* Confirmation suppression carte */}
      {confirmDelete ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setConfirmDelete(null)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <Trash2 className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Efase kat la?</h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                Kat •••• {card?.lastFour} ap disparèt definitivman.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  className="bg-destructive shadow-destructive/25"
                  onClick={() => {
                    if (confirmDelete) removeCard(confirmDelete)
                  }}
                >
                  Wi, efase
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setConfirmDelete(null)}>
                  Anile
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add card modal — step 1 : type */}
      {addOpen === 1 ? (
        <Overlay onClose={() => setAddOpen(null)}>
          <h2 className="text-lg font-extrabold">Chwazi yon kat</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ki tip kat ou vle kreye a?</p>
          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setAddOpen(2)}
              className="rounded-2xl bg-secondary p-4 text-left transition active:scale-[0.98]"
            >
              <p className="font-bold">Multi-usage</p>
              <p className="text-sm text-muted-foreground">
                Achat online ak abonnman — rèsante jiskaske ou deside.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(3)}
              className="rounded-2xl bg-secondary p-4 text-left transition active:scale-[0.98]"
            >
              <p className="font-bold">Tanporè 24 èdtan</p>
              <p className="text-sm text-muted-foreground">
                Yon sèl achta — kat la detwi otomatikman apre 24h.
              </p>
            </button>
          </div>
        </Overlay>
      ) : null}

      {/* Add card modal — step 2 : name + color */}
      {addOpen === 2 ? (
        <Overlay onClose={() => setAddOpen(null)}>
          <h2 className="text-lg font-extrabold">Pèsonalize kat ou</h2>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Non sou kat la</span>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={22}
              placeholder="Egzanp : Abonnman"
              className="h-13 w-full rounded-2xl border border-input bg-card px-4 py-3.5 font-medium outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
            />
          </label>
          <p className="mb-2 mt-4 text-sm font-semibold">Koulè</p>
          <div className="flex gap-3">
            {mockCardColors.map((c) => (
              <button
                key={c.token}
                type="button"
                onClick={() => setColorToken(c.token)}
                aria-label={c.label}
                style={{ backgroundColor: c.hex }}
                className={cn(
                  'flex size-11 items-center justify-center rounded-full transition-all',
                  colorToken === c.token ? 'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card' : '',
                )}
              >
                {colorToken === c.token ? <Check className="size-5 text-white" /> : null}
              </button>
            ))}
          </div>
          <div className="mt-auto pt-6">
            <PrimaryButton onClick={createCard}>Kreye kat la</PrimaryButton>
          </div>
        </Overlay>
      ) : null}

      {/* Add card modal — step 3 : success */}
      {addOpen === 3 ? (
        <Overlay onClose={() => setAddOpen(null)}>
          <div className="flex flex-col items-center py-4 text-center">
            <span className="animate-pop flex size-20 items-center justify-center rounded-full bg-success text-white shadow-xl">
              <Check className="size-10" strokeWidth={2.5} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold">Kat kreye!</h2>
            <p className="mt-2 max-w-60 text-sm text-muted-foreground">
              Kat tanporè w la aktif pou 24 èdtan. Ou ka sèvi avè l touswit.
            </p>
          </div>
          <div className="pt-4">
            <PrimaryButton
              onClick={() => {
                createTemp()
                setAddOpen(null)
              }}
            >
              Mèsi
            </PrimaryButton>
          </div>
        </Overlay>
      ) : null}
    </div>
  )

  function createTemp() {
    const created: VirtualCard = {
      id: `card_${Date.now()}`,
      kind: 'temp',
      nameOnCard: 'Kat 24è',
      lastFour: String(1000 + Math.floor(Math.random() * 9000)),
      expiry: '08/26',
      cvv: String(100 + Math.floor(Math.random() * 900)),
      frozen: false,
      colorToken: 'chart-3',
      brand: 'piyes',
      createdAt: new Date().toISOString(),
    }
    setCards((cs) => [...cs, created])
    setIndex(cards.length)
  }
}

function CardVisual({
  card,
  revealed,
  onClick,
}: {
  card: VirtualCard
  revealed: boolean
  onClick: () => void
}) {
  const gradient =
    card.colorToken === 'accent'
      ? 'from-accent to-accent/70'
      : card.colorToken === 'chart-2'
        ? 'from-[var(--chart-2)] to-[var(--chart-2)]/70'
        : card.colorToken === 'chart-3'
          ? 'from-[var(--chart-3)] to-[var(--chart-3)]/70'
          : card.colorToken === 'chart-5'
            ? 'from-[var(--chart-5)] to-[var(--chart-5)]/70'
            : 'from-primary to-primary/70'

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative mt-2 flex h-48 w-full flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br p-5 text-left text-white shadow-xl transition active:scale-[0.98]',
        gradient,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-black italic tracking-tight">
          {card.brand === 'mastercard' ? 'piYès! · MC' : 'piYès!'}
        </span>
        <Snowflake className={cn('size-5 transition-opacity', card.frozen ? 'opacity-100' : 'opacity-0')} />
      </div>

      <div>
        <p className="font-mono text-lg font-bold tracking-widest">
          •••• •••• •••• {revealed ? card.lastFour : '••••'}
        </p>
        <div className="mt-2 flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-wider opacity-70">Titilè</p>
            <p className="text-xs font-bold uppercase">{card.nameOnCard}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wider opacity-70">Ekspire</p>
            <p className="text-xs font-bold">{revealed ? card.expiry : '••/••'}</p>
          </div>
        </div>
      </div>

      {card.frozen ? (
        <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-lg font-black uppercase tracking-[0.3em] opacity-30">
          Giele
        </span>
      ) : null}
    </button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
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
