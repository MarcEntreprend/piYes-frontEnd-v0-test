'use client'

import { ArrowDownLeft, ArrowUpRight, Clock, TrendingUp, FileText } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { transactionReport } from '@/lib/data/report'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

const TYPE_LABELS: Record<string, string> = {
  TRANSFER: 'Transfert',
  DEPOSIT: 'Depo',
  WITHDRAW: 'Retrè',
  RECHARGE: 'Rechaj',
  INTERNATIONAL: 'Entènasyonal',
  REQUEST: 'Demann',
  SCHEDULED: 'Planifye',
  CARD_PAYMENT: 'Kart',
  INTERBANK_OUT: 'Antre bank',
}

export function ReportScreen() {
  const { back } = useNav()
  const { summary, byType, byMonth } = transactionReport

  const total = summary.totalInHTG + summary.totalOutHTG
  const byTypeEntries = Object.entries(byType).filter(([, count]) => count > 0)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Rapò" subtitle="Out 2026" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-success/10 p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success">
              <ArrowDownLeft className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Antre</p>
            <p className="text-lg font-extrabold tabular-nums">
              {formatShortHTG(summary.totalInHTG)}
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
              <ArrowUpRight className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Soti</p>
            <p className="text-lg font-extrabold tabular-nums">
              {formatShortHTG(summary.totalOutHTG)}
            </p>
          </div>
        </div>

        {/* Totals */}
        <div className="mt-3 flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15">
              <TrendingUp className="size-5" strokeWidth={2.2} />
            </span>
            <div className="flex-1">
              <p className="text-sm text-primary-foreground/80">Total mouvmaman</p>
              <p className="text-xl font-extrabold tabular-nums">{formatShortHTG(total)}</p>
            </div>
            <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-xs font-bold">
              {summary.count} tranzaksyon
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent/12 text-accent">
              <Clock className="size-5" strokeWidth={2.2} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">An atant</p>
              <p className="text-xs text-muted-foreground">{summary.pending} tranzaksyon</p>
            </div>
            <span className="rounded-full bg-accent/12 px-2.5 py-1 text-xs font-bold text-accent">
              {summary.pending}
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
            <span className="flex size-10 items-center justify-center rounded-xl bg-destructive/12 text-destructive">
              <FileText className="size-5" strokeWidth={2.2} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Echwe</p>
              <p className="text-xs text-muted-foreground">{summary.failed} tranzaksyon</p>
            </div>
            <span className="rounded-full bg-destructive/12 px-2.5 py-1 text-xs font-bold text-destructive">
              {summary.failed}
            </span>
          </div>
        </div>

        {/* By type */}
        <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Repatisyon pa tip
        </h2>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {byTypeEntries.map(([type, count], i) => {
            const pct = summary.count ? Math.round((count / summary.count) * 100) : 0
            return (
              <div
                key={type}
                className="flex items-center gap-3 px-4 py-3.5"
                style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
              >
                <span className="w-28 text-sm font-semibold">
                  {TYPE_LABELS[type] ?? type}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right text-sm font-bold tabular-nums">{count}</span>
              </div>
            )
          })}
        </div>

        <button onClick={back} className="mt-8 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>
      </div>
    </div>
  )
}
