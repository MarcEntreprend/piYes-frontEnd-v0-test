// components/piyes/screens/scheduled-payments.tsx

'use client'

import { useMemo, useState } from 'react'
import { CalendarClock, Plus, ChevronRight, Repeat, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { scheduledPayments } from '@/lib/data/scheduler'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const freqLabel: Record<string, string> = {
  once: 'Yon fwa',
  weekly: 'Chak semèn',
  monthly: 'Chak mwa',
}

const statusMeta: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'An atant', cls: 'bg-accent/12 text-accent' },
  CONFIRMED: { label: 'Konfime', cls: 'bg-success/12 text-success' },
  EXECUTED: { label: 'Fèt', cls: 'bg-secondary text-muted-foreground' },
  CANCELLED: { label: 'Anile', cls: 'bg-destructive/12 text-destructive' },
  DRAFT: { label: 'Brouyon', cls: 'bg-secondary text-muted-foreground' },
}

type Tab = 'outgoing' | 'incoming'

export function ScheduledPaymentsScreen() {
  const { push, back } = useNav()
  const [tab, setTab] = useState<Tab>('outgoing')

  const counts = useMemo(
    () => ({
      outgoing: scheduledPayments.filter((s) => s.type === 'outgoing').length,
      incoming: scheduledPayments.filter((s) => s.type === 'incoming').length,
    }),
    [scheduledPayments.length],
  )

  const list = useMemo(
    () =>
      scheduledPayments
        .filter((s) => s.type === tab)
        .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)),
    [tab, scheduledPayments.length],
  )

  const totals = useMemo(() => {
    const pending = list.filter((s) => s.status === 'PENDING' || s.status === 'DRAFT')
    const done = list.filter((s) => s.status === 'EXECUTED')
    return {
      total: pending.reduce((a, s) => a + s.amountHTG, 0),
      doneTotal: done.reduce((a, s) => a + s.amountHTG, 0),
      progress:
        pending.length + done.length > 0
          ? Math.round((done.length / (pending.length + done.length)) * 100)
          : 0,
    }
  }, [list])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Peman pwograme"
        onBack={back}
        right={
          <button
            type="button"
            onClick={() => push('scheduler-create')}
            aria-label="Nouvo peman pwograme"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90 shadow-sm"
          >
            <Plus className="size-6" strokeWidth={2.4} />
          </button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Tabs entrant / sortant */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
            {(['outgoing', 'incoming'] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                  tab === t
                    ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                {t === 'outgoing' ? (
                  <ArrowUpRight className="size-3.5" />
                ) : (
                  <ArrowDownLeft className="size-3.5" />
                )}
                {t === 'outgoing' ? `M ap peye (${counts.outgoing})` : `M ap resevwa (${counts.incoming})`}
              </button>
            ))}
          </div>

          {/* Stats card */}
          {list.length > 0 && (
            <div className="rounded-3xl bg-primary p-4 text-primary-foreground shadow-lg shadow-primary/20">
              <p className="text-xs text-primary-foreground/70">
                {tab === 'outgoing' ? 'Total a peye' : 'Total a resevwa'}
              </p>
              <p className="text-2xl font-extrabold tabular-nums">{formatShortHTG(totals.total)}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-white" style={{ width: `${totals.progress}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] font-semibold text-primary-foreground/70">
                {totals.progress}% deja egzekite · {formatShortHTG(totals.doneTotal)} fèt
              </p>
            </div>
          )}

          {/* List */}
          <div className="space-y-3">
            {list.map((s) => {
              const meta = statusMeta[s.status] ?? statusMeta.DRAFT
              return (
                <button
                  key={s.id}
                  onClick={() => push('scheduler-detail', { scheduledPaymentId: s.id })}
                  className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
                >
                  <span
                    className={cn(
                      'flex size-11 shrink-0 items-center justify-center rounded-xl',
                      s.type === 'outgoing' ? 'bg-primary/10 text-primary' : 'bg-success/12 text-success',
                    )}
                  >
                    <CalendarClock className="size-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold leading-tight">{s.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {s.counterparty} · {freqLabel[s.frequency]}
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-xs">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold',
                          meta.cls,
                        )}
                      >
                        {meta.label}
                      </span>
                      <span className="font-medium text-muted-foreground">
                        {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(
                          new Date(s.dueDate),
                        )}
                      </span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-[15px] font-extrabold tabular-nums">
                      {formatShortHTG(s.amountHTG)}
                    </span>
                    <span className="flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">
                      <Repeat className="size-3" /> {freqLabel[s.frequency]}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                </button>
              )
            })}
          </div>

          {/* Create new button */}
          <button
            onClick={() => push('scheduler-create')}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/70 py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
          >
            <Plus className="size-4" />
            Planifye yon peman
          </button>
        </div>
      </div>
    </div>
  )
}