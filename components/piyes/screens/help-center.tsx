'use client'

import { useEffect, useMemo, useState } from 'react'
import { MessageSquare, Phone, Mail, ChevronDown, Search, Bot } from 'lucide-react'

import { useScrollRestore } from '@/lib/scroll-restore'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { AiSupportChat } from '../ai-support-chat'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'Kijan m voye lajan?',
    a: 'Klike sou bouton Voye sou akèy la, chwazi yon kontak oswa eskane yon QR, antre montan an epi konfime ak kòd sekrè ou.',
    cat: 'Peman',
  },
  {
    q: 'Konbyen li koute?',
    a: 'Voye ak resevwa lajan sou piYès se gratis. Kèk sèvis deyò ka gen ti frè, yo toujou montre li anvan ou konfime.',
    cat: 'Peman',
  },
  {
    q: 'Kijan m ta chanje kòd sekrè mwen?',
    a: 'Ale nan Pwofil → Sekirite → Chanje kòd sekrè. W ap bezwen kòd la aktyèl la pou konfime chanjman an.',
    cat: 'Sekirite',
  },
  {
    q: 'Montan mwen pa rive?',
    a: 'Tcheke estati tranzaksyon an nan Aktivite. Si li toujou an atant apre 30 minit, kontakte sipò a avèk referans tranzaksyon an.',
    cat: 'Peman',
  },
  {
    q: 'Kouman kle peman yo mache?',
    a: 'Kle ou yo (imèl, telefòn, tag @) se fason lòt moun jwenn ou. Jere yo nan Kle peman — verifye chak kle ak yon kod OTP.',
    cat: 'Kont',
  },
  {
    q: 'Kisa Open Banking ye?',
    a: 'Se API piblik ou ka sèvi ak kle X-API-Key pou konekte aplikasyon ou yo ak kont piYès ou. Jere kle yo nan Open Banking.',
    cat: 'Kont',
  },
]

const categories = ['Tout', 'Peman', 'Sekirite', 'Kont'] as const

export function HelpCenterScreen() {
  const { push, payload } = useNav()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<(typeof categories)[number]>('Tout')
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [highlighted, setHighlighted] = useState<string | null>(null)

  // Deep-link scroll+highlight — V0 ?scroll=faq-2 parity via payload.highlightId
  useEffect(() => {
    const target = payload.highlightId
    if (!target) return
    // Assure visibilité si filtre/catégorie cachait la cible
    setCat('Tout')
    setQuery('')
    const t = setTimeout(() => {
      const el = document.getElementById(target)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setHighlighted(target)
        const idx = faqs.findIndex((_, fi) => `faq-${fi}` === target)
        if (idx >= 0) setOpenIdx(idx)
        setTimeout(() => setHighlighted(null), 3000)
      }
    }, 350)
    return () => clearTimeout(t)
  }, [payload.highlightId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return faqs.filter(
      (f) =>
        (cat === 'Tout' || f.cat === cat) &&
        (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
    )
  }, [query, cat])

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Èd ak sipò" />

      <div ref={useScrollRestore('help-center')} className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Search */}
        <span className="flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
          <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chèche nan kesyon yo…"
            className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
          />
        </span>

        {/* Categories */}
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-95',
                cat === c
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-secondary text-secondary-foreground hover:bg-muted',
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* AI chat entry */}
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-primary/6 p-4 text-left ring-1 ring-primary/20 transition active:scale-[0.98]"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bot className="size-5" strokeWidth={2.2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold leading-tight text-primary">Mande asistan IA a</span>
            <span className="block text-sm text-muted-foreground">
              Repons imedya sou sèvis piYès — 24/7
            </span>
          </span>
        </button>

        {/* FAQ accordion */}
        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Kesyon yo poze souvan
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {filtered.map((f, i) => {
            const open = openIdx === i
            const fid = `faq-${faqs.indexOf(f)}`
            const isHl = highlighted === fid
            return (
              <div
                key={f.q}
                id={fid}
                className={cn('transition-all', isHl && 'ring-2 ring-primary/30 bg-primary/5')}
                style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                >
                  <span className="flex-1 font-semibold">{f.q}</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform',
                      open && 'rotate-180',
                    )}
                  />
                </button>
                {open ? (
                  <p className="animate-rise px-4 pb-4 text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </p>
                ) : null}
              </div>
            )
          })}
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Pa gen rezilta — eseye lòt mo oswa mande asistan IA a.
            </p>
          ) : null}
        </div>

        {/* Contact canaux — fonctionnels */}
        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Kontakte nou
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {[
            {
              icon: MessageSquare,
              label: 'Chat avèk sipò a',
              sub: 'Repons an mwens pase 5 minit',
              action: () => setChatOpen(true),
            },
            {
              icon: Phone,
              label: '+509 2810-0000',
              sub: 'Lendi – samdi, 8h – 20h',
              action: () => (window.location.href = 'tel:+50928100000'),
            },
            {
              icon: Mail,
              label: 'sipò@piyes.ht',
              sub: 'Repons nan 24h',
              action: () => (window.location.href = 'mailto:sipot@piyes.ht'),
            },
          ].map((c, i) => (
            <button
              key={c.label}
              type="button"
              onClick={c.action}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
              style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="size-5" strokeWidth={2.2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{c.label}</span>
                <span className="block text-xs text-muted-foreground">{c.sub}</span>
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => push('support')}
          className="mx-auto mt-6 block text-sm font-semibold text-primary hover:underline"
        >
          Tout kanal sipò yo
        </button>
      </div>

      {chatOpen ? <AiSupportChat context="Èd" onClose={() => setChatOpen(false)} /> : null}
    </div>
  )
}
