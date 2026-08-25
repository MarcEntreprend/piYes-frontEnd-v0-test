// components/piyes/screens/scheduler-create.tsx

'use client'

import { useState } from 'react'
import {
  CalendarClock,
  Check,
  AtSign,
  Copy,
  QrCode,
  CalendarDays,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Field } from '../field'
import { AmountInput } from '../amount-input'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { copyText } from '@/lib/clipboard'
import { addScheduledPayment, scheduledPayments } from '@/lib/data/scheduler'
import { formatShortHTG } from '@/lib/format'
import type { ScheduledPaymentView } from '@/lib/types'
import { cn } from '@/lib/utils'

const frequencies = [
  { id: 'once', label: 'Yon fwa' },
  { id: 'weekly', label: 'Chak semèn' },
  { id: 'monthly', label: 'Chak mwa' },
] as const

const dayOptions = [1, 2, 3, 5, 7]
const channelLabel = { push: 'Notifikasyon', email: 'Imèl', sms: 'SMS' } as const

export function SchedulerCreateScreen() {
  const { back, push, payload } = useNav()
  const { showToast } = useToast()
  const [title, setTitle] = useState(payload.title ?? '')
  const [counterparty, setCounterparty] = useState('@')
  const [frequency, setFrequency] = useState<(typeof frequencies)[number]['id']>('monthly')
  const [type, setType] = useState<'outgoing' | 'incoming'>('outgoing')
  const [dueDate, setDueDate] = useState('')
  const [amount, setAmount] = useState('')
  const [days, setDays] = useState<number[]>([2])
  const [channel, setChannel] = useState<'push' | 'email' | 'sms'>('push')
  const [created, setCreated] = useState<ScheduledPaymentView | null>(null)
  const [copied, setCopied] = useState(false)

  const value = Number(amount || '0')
  const todayISO = new Date().toISOString().slice(0, 10)
  const canCreate =
    title.trim().length > 0 && counterparty.length > 1 && value > 0 && dueDate !== ''

  const [token, setToken] = useState('')
  const shareUrl = created ? `https://piyes.ht/schedule?token=${token}` : ''

  const create = () => {
    const token = `tok_${Math.random().toString(36).slice(2, 10)}`
    const payment: ScheduledPaymentView = {
      id: `sch_${Date.now()}`,
      title: title.trim(),
      amountHTG: value,
      counterparty: counterparty.startsWith('@') ? counterparty : `@${counterparty}`,
      dueDate: new Date(`${dueDate}T09:00:00`).toISOString(),
      type,
      frequency,
      status: 'PENDING',
      reminders: { daysBefore: days, channel },
    }
    addScheduledPayment(payment)
    setCreated(payment)
    setToken(token)
    showToast('Peman an planifye!', 'success')
  }

  // ============================================================ SUCCESS VIEW
  if (created) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader title="Peman pwograme" onBack={back} />

        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-4 pt-2">
            <div className="rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm">
              <span className="animate-pop flex size-16 items-center justify-center rounded-full bg-success text-white shadow-xl">
                <Check className="size-8" strokeWidth={3} />
              </span>
              <h1 className="mt-4 text-xl font-extrabold">Planifye!</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {created.title} ·{' '}
                {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(
                  new Date(created.dueDate),
                )}
              </p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {formatShortHTG(created.amountHTG)}
              </p>

              {/* QR du token */}
              <div className="mt-5 rounded-2xl bg-white p-3 shadow-inner">
                <QRCodeSVG value={shareUrl} size={140} fgColor="#1e2430" level="M" />
              </div>

              {/* Copie lien */}
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyText(shareUrl)
                  setCopied(ok)
                  setTimeout(() => setCopied(false), 1600)
                }}
                className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl border border-border/70 bg-secondary/60 px-4 py-3 transition hover:bg-secondary active:scale-[0.98]"
              >
                <span className="truncate font-mono text-xs">{shareUrl}</span>
                <span
                  className={cn(
                    'flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold',
                    copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
                  )}
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? 'Kopye!' : 'Kopye lyen an'}
                </span>
              </button>

              <p className="mt-3 rounded-xl bg-primary/6 p-3 text-xs leading-relaxed font-medium text-primary">
                Lòt moun ka louvri lyen sa a pou konfime peman an. Rapèl yo ap voye{' '}
                {days.length > 0 ? `${days.join(', ')} jou anvan` : 'pa gen rapèl chwazi'}.
              </p>
            </div>

            <div className="space-y-3">
              <PrimaryButton onClick={() => push('scheduled-payments')}>
                <CalendarDays className="size-5" /> Wè peman mwen yo
              </PrimaryButton>
              <PrimaryButton variant="secondary" onClick={() => push('home')}>
                Fini
              </PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================ CREATE FORM
  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Planifye yon peman"
        subtitle={`${scheduledPayments.length} deja aktif`}
        onBack={back}
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Titre */}
          <Field
            label="Tit"
            icon={CalendarClock}
            placeholder="Lwaye, faktirè..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* Tag / Counterparty */}
          <Field
            label={type === 'outgoing' ? 'Resevwa lajan (tag)' : 'Moun k ap peye (tag)'}
            icon={AtSign}
            placeholder="@kontak"
            value={counterparty}
            onChange={(e) =>
              setCounterparty(e.target.value.startsWith('@') ? e.target.value : `@${e.target.value}`)
            }
          />

          {/* Type */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">Sens</p>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
              {(['outgoing', 'incoming'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    'rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                    type === t
                      ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                >
                  {t === 'outgoing' ? 'M ap peye' : 'M ap resevwa'}
                </button>
              ))}
            </div>
          </section>

          {/* Due date */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Dat egzekisyon
            </p>
            <div className="flex h-13 items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
              <CalendarDays className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
              <input
                type="date"
                min={todayISO}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-full w-full bg-transparent text-[15px] font-medium outline-none"
              />
            </div>
          </section>

          {/* Frequency */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Repetisyon
            </p>
            <div className="flex gap-2">
              {frequencies.map((f) => {
                const on = frequency === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFrequency(f.id)}
                    className={cn(
                      'flex-1 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-95',
                      on
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'border border-border/70 bg-card text-foreground shadow-sm hover:bg-secondary',
                    )}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Reminders */}
          <section>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Rapèl yo
            </p>
            <div className="flex flex-wrap gap-2">
              {dayOptions.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setDays((ds) =>
                      ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d].sort((a, b) => b - a),
                    )
                  }
                  className={cn(
                    'rounded-full px-3.5 py-2 text-xs font-bold transition-all active:scale-95',
                    days.includes(d)
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'border border-border/70 bg-card text-muted-foreground shadow-sm hover:bg-secondary',
                  )}
                >
                  {d} jou
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
              {(Object.keys(channelLabel) as Array<keyof typeof channelLabel>).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChannel(c)}
                  className={cn(
                    'rounded-xl py-2 text-xs font-bold transition-all active:scale-95',
                    channel === c
                      ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                >
                  {channelLabel[c]}
                </button>
              ))}
            </div>
          </section>

          {/* Amount avec AmountInput */}
          <section className="rounded-3xl bg-secondary/60 px-4 py-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Montan
              </p>
              <div className="mt-2">
                <AmountInput
                  value={amount}
                  onChange={setAmount}
                  quickAmounts={[]}
                  onQuickAmount={(q) => setAmount(String(q))}
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <PrimaryButton disabled={!canCreate} onClick={create}>
            <Check className="size-5" strokeWidth={2.6} />
            Planifye {value > 0 ? formatShortHTG(value) : ''}
          </PrimaryButton>
          {!dueDate && value > 0 && title && (
            <p className="mt-2 text-center text-xs font-semibold text-accent">
              Chwazi dat egzekisyon an.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}