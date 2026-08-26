'use client'

import { useMemo, useState } from 'react'
import {
  CalendarClock,
  QrCode,
  RefreshCcw,
  Bell,
  Check,
  Trash2,
  Copy,
  Repeat,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { copyText } from '@/lib/clipboard'
import { scheduledPayments, removeScheduledPayment, updateScheduledPaymentStatus, updateScheduledPaymentReminders } from '@/lib/data/scheduler'
import { mockScheduledQrRegenerated } from '@/data'
import { formatShortHTG } from '@/lib/format'
import type { ScheduledPaymentView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useHighlight } from '@/lib/highlight'

const freqLabel: Record<string, string> = {
  once: 'Yon fwa',
  weekly: 'Chak semèn',
  monthly: 'Chak mwa',
}

const channelLabel: Record<string, string> = {
  push: 'Notifikasyon',
  email: 'Imèl',
  sms: 'SMS',
}

const dayOptions = [1, 2, 3, 5, 7]

export function SchedulerDetailScreen() {
  const { payload, push, back } = useNav()
  useHighlight(payload.highlightId)
  const initial = useMemo(
    () => scheduledPayments.find((s) => s.id === payload.scheduledPaymentId),
    [payload.scheduledPaymentId],
  )
  const [payment, setPayment] = useState<ScheduledPaymentView | null>(initial ?? null)
  const [qrData, setQrData] = useState(mockScheduledQrRegenerated.qrData)
  const [days, setDays] = useState<number[]>(payment?.reminders.daysBefore ?? [])
  const [channel, setChannel] = useState(payment?.reminders.channel ?? 'push')
  const [savedMsg, setSavedMsg] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!payment) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Peman pwograme" />
        <p className="px-6 text-sm text-muted-foreground">Peman sa a pa egziste.</p>
      </div>
    )
  }

  const isOutgoing = payment.type === 'outgoing'
  const canConfirm = payment.status === 'PENDING' || payment.status === 'DRAFT'

  const toggleDay = (d: number) =>
    setDays((ds) => (ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d].sort((a, b) => b - a)))

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Detay peman" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Amount hero */}
        <div data-highlight-id={payment.id} className="mt-2 flex flex-col items-center rounded-3xl bg-card p-6 text-center ring-1 ring-border">
          <span
            className={cn(
              'flex size-14 items-center justify-center rounded-full',
              isOutgoing ? 'bg-primary/10 text-primary' : 'bg-success/12 text-success',
            )}
          >
            {isOutgoing ? (
              <ArrowUpRight className="size-7" strokeWidth={2.2} />
            ) : (
              <ArrowDownLeft className="size-7" strokeWidth={2.2} />
            )}
          </span>
          <p className="mt-3 text-4xl font-extrabold tabular-nums">{formatShortHTG(payment.amountHTG)}</p>
          <p className="mt-1 font-bold">{payment.title}</p>
          <p className="text-sm text-muted-foreground">{payment.counterparty}</p>
          <div className="mt-3 flex items-center gap-2">
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-bold',
                payment.status === 'CONFIRMED' || payment.status === 'EXECUTED'
                  ? 'bg-success/12 text-success'
                  : payment.status === 'CANCELLED'
                    ? 'bg-destructive/12 text-destructive'
                    : 'bg-accent/12 text-accent',
              )}
            >
              {payment.status}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
              <Repeat className="size-3" /> {freqLabel[payment.frequency]}
            </span>
          </div>
        </div>

        {/* Schedule info */}
        <div className="mt-5 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <Row
            icon={<CalendarClock className="size-4" />}
            label="Dat egzekisyon"
            value={new Intl.DateTimeFormat('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date(payment.dueDate))}
          />
          <Row
            icon={<Bell className="size-4" />}
            label="Rapèl"
            value={
              days.length > 0
                ? `${days.join(', ')} jou anvan · ${channelLabel[channel]}`
                : 'Pa gen rapèl'
            }
          />
        </div>

        {/* QR section — /scheduler/{id}/regenerate-qr + by-token share link */}
        <h2 className="mt-6 text-base font-bold">QR peman an</h2>
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <div className="flex items-start gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
              <QrCode className="size-6" strokeWidth={2} />
            </span>
            <p className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
              {qrData}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQrData(`${mockScheduledQrRegenerated.qrData}&r=${Date.now()}`)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-2.5 text-sm font-bold transition active:scale-[0.98]"
          >
            <RefreshCcw className="size-4" />
            Rejenere QR
          </button>
        </div>

        {/* Share token link — GET /scheduler/by-token/{token} */}
        <h2 className="mt-6 text-base font-bold">Lyen patajab</h2>
        <button
          type="button"
          onClick={async () => {
            const ok = await copyText(`piyes.ht/s/${initialToken(payment)}`)
            setCopied(ok)
            setTimeout(() => setCopied(false), 1600)
          }}
          className="mt-3 flex w-full items-center justify-between rounded-2xl bg-secondary px-4 py-3 transition active:scale-[0.98]"
        >
          <span className="truncate font-mono text-xs">piyes.ht/s/…</span>
          <span
            className={cn(
              'ml-2 flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold',
              copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
            )}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Kopye!' : 'Kopye'}
          </span>
        </button>

        {/* Reminders editor — PATCH /scheduler/{id}/reminders */}
        <h2 className="mt-6 text-base font-bold">Rapèl yo</h2>
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Ki lè n dwe raple ou?
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {dayOptions.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={cn(
                  'rounded-full px-3.5 py-2 text-xs font-bold transition-all',
                  days.includes(d)
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'bg-secondary text-muted-foreground',
                )}
              >
                {d} jou
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Kanal
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary p-1.5">
            {(Object.keys(channelLabel) as Array<'push' | 'email' | 'sms'>).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChannel(c)}
                className={cn(
                  'rounded-xl py-2.5 text-xs font-bold transition-all',
                  channel === c ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                )}
              >
                {channelLabel[c]}
              </button>
            ))}
          </div>

          <PrimaryButton
            className="mt-4 h-12 text-sm"
            onClick={() => {
              if (payment) updateScheduledPaymentReminders(payment.id, { daysBefore: days, channel })
              setPayment((p) =>
                p ? { ...p, reminders: { daysBefore: days, channel } } : p,
              )
              setSavedMsg(true)
              setTimeout(() => setSavedMsg(false), 1800)
            }}
          >
            {savedMsg ? (
              <>
                <Check className="size-4" /> Sove!
              </>
            ) : (
              'Sove rapèl yo'
            )}
          </PrimaryButton>
        </div>

        {/* Actions — POST /scheduler/confirm · DELETE /scheduler/{id} */}
        <div className="mt-6 space-y-3 pb-2">
          {canConfirm ? (
            <PrimaryButton
              onClick={() => {
                if (!payment) return
                // Port v0 : le payeur passe par le flux de transfert avec montant
                // verrouillé, puis revient ici via sourceScreen=scheduler-detail.
                const slug = payment.counterparty
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '')
                  .slice(0, 12)
                push('send-amount', {
                  contact: {
                    id: `sch_${payment.id}`,
                    name: payment.counterparty,
                    tag: `@${slug || 'benefisyè'}`,
                    phone: '',
                    initials: payment.counterparty
                      .split(' ')
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase(),
                    avatarColor: 'primary',
                    favorite: false,
                  },
                  amount: payment.amountHTG,
                  lockedAmount: true,
                  note: payment.title,
                  scheduledPaymentId: payment.id,
                  sourceScreen: 'scheduler-detail',
                })
              }}
            >
              <Check className="size-5" strokeWidth={2.5} />
              Peye kounye a
            </PrimaryButton>
          ) : null}
          {payment.status !== 'CANCELLED' && payment.status !== 'EXECUTED' ? (
            <PrimaryButton variant="secondary" onClick={() => {
              setPayment((p) => (p ? { ...p, status: 'CANCELLED' } : p))
              if (payment) updateScheduledPaymentStatus(payment.id, 'CANCELLED')
            }}>
              Anile peman an
            </PrimaryButton>
          ) : null}
          <button
            type="button"
            onClick={() => {
              // DELETE /scheduler/{id} — retire du store (persiste en session).
              if (payment) removeScheduledPayment(payment.id)
              back()
            }}
            className="w-full py-2 text-center text-sm font-semibold text-destructive hover:underline"
          >
            Efase peman sa a
          </button>
        </div>
      </div>
    </div>
  )
}

function initialToken(p: ScheduledPaymentView): string {
  return `tok_${p.id.replace('sch_', '')}`
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 last:border-b-0">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="ml-auto max-w-52 truncate text-right text-sm font-semibold capitalize">
        {value}
      </span>
    </div>
  )
}
