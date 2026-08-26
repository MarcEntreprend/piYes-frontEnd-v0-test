// components/piyes/screens/scheduled-payments.tsx

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarClock, Plus, ChevronRight, Repeat, ArrowDownLeft, ArrowUpRight, Search, Trash2, X, Check, CheckSquare } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { scheduledPayments, removeScheduledPayment, updateScheduledPaymentStatus } from '@/lib/data/scheduler'
import { onDataChange } from '@/lib/sync'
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
  const { showToast } = useToast()
  const [tab, setTab] = useState<Tab>('outgoing')
  const [query, setQuery] = useState('')
  // Multi-sélection batch delete (port v0)
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [, bump] = useState(0)

  // Sync-service : détection pending → CONFIRMED (port v0 polling)
  useEffect(() => {
    return onDataChange((e) => {
      if (e.kind !== 'scheduled:confirmed') return
      updateScheduledPaymentStatus(e.id, 'CONFIRMED')
      bump((n) => n + 1)
      showToast(`Peman konfime: ${String(e.meta?.title ?? '')}`, 'success')
    })
  }, [showToast])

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
        .filter(
          (s) =>
            !query.trim() ||
            s.title.toLowerCase().includes(query.trim().toLowerCase()) ||
            s.counterparty.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)),
    [tab, scheduledPayments.length, query],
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectMode((m) => !m)
                setSelected(new Set())
              }}
              aria-label="Seleksyon"
              className={cn(
                'flex size-10 items-center justify-center rounded-full transition-all active:scale-90',
                selectMode ? 'bg-destructive text-white' : 'bg-secondary hover:bg-muted',
              )}
            >
              <Trash2 className="size-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => push('scheduler-create')}
              aria-label="Nouvo peman pwograme"
              className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90 shadow-sm"
            >
              <Plus className="size-6" strokeWidth={2.4} />
            </button>
          </div>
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

          {/* Recherche (port v0) */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 shadow-sm focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche peman oswa moun…"
              className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Efase"
                className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary active:scale-90"
              >
                <X className="size-4" />
              </button>
            ) : null}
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
            {list.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                {query ? 'Pa gen rezilta pou rechèch sa a.' : 'Pa gen peman pwograme.'}
              </p>
            ) : null}
            {list.map((s) => {
              const meta = statusMeta[s.status] ?? statusMeta.DRAFT
              const isSelected = selected.has(s.id)
              return (
                <div
                  key={s.id}
                  data-highlight-id={s.id}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border transition',
                    selectMode && isSelected
                      ? 'border-primary bg-primary/8'
                      : 'border-border/70 bg-card shadow-sm',
                  )}
                >
                  {/* Checkbox en mode sélection (port v0) */}
                  {selectMode ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSelected((prev) => {
                          const next = new Set(prev)
                          if (next.has(s.id)) next.delete(s.id)
                          else next.add(s.id)
                          return next
                        })
                      }
                      aria-label="Chwazi"
                      className={cn(
                        'ml-3 flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input',
                      )}
                    >
                      {isSelected ? <Check className="size-3.5" strokeWidth={3} /> : null}
                    </button>
                  ) : null}
                  <button
                    onClick={() =>
                      selectMode
                        ? setSelected((prev) => {
                            const next = new Set(prev)
                            if (next.has(s.id)) next.delete(s.id)
                            else next.add(s.id)
                            return next
                          })
                        : push('scheduler-detail', {
                            scheduledPaymentId: s.id,
                            highlightId: undefined,
                          })
                    }
                    onContextMenu={(e) => e.preventDefault()}
                    className={cn(
                      'min-w-0 flex-1 p-4 text-left transition hover:bg-secondary active:scale-[0.98]',
                      (selectMode ? '' : 'rounded-2xl'),
                    )}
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
                </div>
              )
            })}
          </div>

          {/* Create new button */}
          <button
            onClick={() => push('scheduler-create')}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/70 py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
          >
            <Plus className="size-4" />
            Nouvo peman pwograme
          </button>
        </div>
      </div>

      {/* Barre batch — suppression multiple (port v0) */}
      {selectMode && selected.size > 0 ? (
        <div className="absolute inset-x-4 bottom-6 z-40 animate-rise rounded-3xl bg-neutral-900/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectMode(false)
                setSelected(new Set())
              }}
              aria-label="Anile"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 active:scale-90"
            >
              <X className="size-4" />
            </button>
            <p className="flex-1 text-sm font-extrabold">{selected.size} chwazi</p>
            <button
              type="button"
              onClick={() => {
                selected.forEach((id) => removeScheduledPayment(id))
                showToast(`${selected.size} peman efase.`, 'success')
                setSelected(new Set())
                setSelectMode(false)
                bump((n) => n + 1)
              }}
              className="flex items-center gap-1.5 rounded-full bg-destructive px-4 py-2.5 text-xs font-bold active:scale-95"
            >
              <Trash2 className="size-3.5" />
              Efase yo
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}