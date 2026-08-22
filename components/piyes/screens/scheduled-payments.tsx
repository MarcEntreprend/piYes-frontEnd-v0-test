'use client'

import { useMemo } from 'react'
import { CalendarClock, Plus, ChevronRight, Repeat } from 'lucide-react'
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

export function ScheduledPaymentsScreen() {
  const { push } = useNav()

  const sorted = useMemo(
    () => [...scheduledPayments].sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)),
    [],
  )

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Peman pwograme"
        right={
          <button
            type="button"
            onClick={() => push('scheduler-create')}
            aria-label="Nouvo peman pwograme"
            className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90"
          >
            <Plus className="size-6" strokeWidth={2.4} />
          </button>
        }
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <p className="text-sm text-muted-foreground">
          Peman yo fèt otomatikman jou dat la. Ou ka anile yo nenpòt lè.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {sorted.map((s) => {
            const meta = statusMeta[s.status] ?? statusMeta.DRAFT
            return (
              <button
                key={s.id}
                onClick={() => push('scheduler-detail', { scheduledPaymentId: s.id })}
                className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CalendarClock className="size-5" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold leading-tight">{s.title}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {s.counterparty} · {freqLabel[s.frequency]}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-xs">
                    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold', meta.cls)}>
                      {meta.label}
                    </span>
                    <span className="font-medium text-muted-foreground">
                      {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(s.dueDate))}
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
                <ChevronRight className="size-5 text-muted-foreground" />
              </button>
            )
          })}
        </div>

        <button
          onClick={() => push('scheduler-create')}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
        >
          <Plus className="size-4" />
          Planifye yon peman
        </button>
      </div>
    </div>
  )
}
