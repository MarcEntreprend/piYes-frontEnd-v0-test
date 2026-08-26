// components/piyes/screens/report.tsx

'use client'

import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Download,
  Printer,
  Clock,
  PiggyBank,
  FileSpreadsheet,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { transactions } from '@/lib/data/transactions'
import { appConfig } from '@/lib/data/config'
import { formatShortHTG, isCredit } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Transaction } from '@/lib/types'

type Period = '1m' | '3m' | '6m' | '12m'

const periods: { key: Period; label: string; months: number }[] = [
  { key: '1m', label: '30 jou', months: 1 },
  { key: '3m', label: '3 mwa', months: 3 },
  { key: '6m', label: '6 mwa', months: 6 },
  { key: '12m', label: '12 mwa', months: 12 },
]

const TYPE_LABELS: Record<string, string> = {
  send: 'Voye',
  receive: 'Resevwa',
  deposit: 'Depo',
  withdraw: 'Retrè',
  payment: 'Peman',
}

export function ReportScreen() {
  const { back } = useNav()
  const { showToast } = useToast()
  const [period, setPeriod] = useState<Period>('3m')
  const [exportOpen, setExportOpen] = useState(false)

  const now = new Date(appConfig.todayISO)

  const inPeriod = (tx: Transaction, start: Date) => new Date(tx.dateISO) >= start
  const periodStart = (months: number) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - months)
    return d
  }

  const txs = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.status !== 'failed' &&
          inPeriod(t, periodStart(periods.find((p) => p.key === period)!.months)),
      ),
    [period],
  )

  const prevTxs = useMemo(() => {
    const months = periods.find((p) => p.key === period)!.months
    return transactions.filter(
      (t) =>
        t.status !== 'failed' &&
        inPeriod(t, periodStart(months * 2)) &&
        !inPeriod(t, periodStart(months)),
    )
  }, [period])

  const stats = useMemo(() => {
    const credit = txs.filter((t) => isCredit(t.type))
    const debit = txs.filter((t) => !isCredit(t.type))
    const totalIn = credit.reduce((a, t) => a + t.amountHTG, 0)
    const totalOut = debit.reduce((a, t) => a + t.amountHTG, 0)
    const volume = totalIn + totalOut
    const prevIn = prevTxs.filter((t) => isCredit(t.type)).reduce((a, t) => a + t.amountHTG, 0)
    const prevOut = prevTxs.filter((t) => !isCredit(t.type)).reduce((a, t) => a + t.amountHTG, 0)
    const net = totalIn - totalOut
    const prevNet = prevIn - prevOut
    const trend = prevNet === 0 ? null : Math.round(((net - prevNet) / Math.abs(prevNet)) * 100)
    return {
      count: txs.length,
      totalIn,
      totalOut,
      avgIn: credit.length ? totalIn / credit.length : 0,
      avgOut: debit.length ? totalOut / debit.length : 0,
      avgAll: txs.length ? volume / txs.length : 0,
      net,
      trend,
      pending: txs.filter((t) => t.status === 'pending').length,
    }
  }, [txs, prevTxs])

  const topPayers = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    for (const t of txs) {
      if (!isCredit(t.type)) continue
      const e = map.get(t.title) ?? { total: 0, count: 0 }
      e.total += t.amountHTG
      e.count += 1
      map.set(t.title, e)
    }
    const arr = [...map.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 5)
    const max = arr[0]?.[1].total ?? 1
    return { list: arr.map(([name, v]) => ({ name, ...v })), max }
  }, [txs])

  const hours = useMemo(() => {
    const counts = new Array(24).fill(0) as number[]
    for (const t of txs) counts[new Date(t.dateISO).getHours()]++
    const slice = counts.slice(6, 24)
    const max = Math.max(...slice, 1)
    return { counts: slice, max, peakHour: 6 + slice.indexOf(Math.max(...slice)) }
  }, [txs])

  const byType = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of txs) {
      const label = TYPE_LABELS[t.type] ?? t.type
      map.set(label, (map.get(label) ?? 0) + t.amountHTG)
    }
    const arr = [...map.entries()].sort((a, b) => b[1] - a[1])
    const total = arr.reduce((a, [, v]) => a + v, 0) || 1
    return arr.map(([label, amount]) => ({ label, amount, pct: Math.round((amount / total) * 100) }))
  }, [txs])

  const savings = useMemo(() => {
    const bankFee = txs.reduce((a, t) => a + Math.round(t.amountHTG * 0.02) + 50, 0)
    return { paid: 0, saved: bankFee, count: txs.length }
  }, [txs])

  const exportCsv = () => {
    const header = 'id;date;type;contrepartie;montant_htg;methode;reference;statut'
    const rows = txs.map((t) =>
      [
        t.id,
        new Date(t.dateISO).toISOString(),
        TYPE_LABELS[t.type] ?? t.type,
        `"${t.title.replace(/"/g, '""')}"`,
        t.amountHTG.toFixed(2),
        t.method,
        t.reference,
        t.status,
      ].join(';'),
    )
    const blob = new Blob(['\uFEFF' + header + '\n' + rows.join('\n')], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `piyes-relev-${period}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setExportOpen(false)
    showToast('Relevo CSV telechaje!', 'success')
  }

  const trendIcon =
    stats.trend == null ? null : stats.trend >= 0 ? (
      <TrendingUp className="size-4" />
    ) : (
      <TrendingDown className="size-4" />
    )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title="Rapò"
        subtitle={new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(now)}
        onBack={back}
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-4 pt-2">
          {/* Period tabs */}
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary/60 p-1.5">
            {periods.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPeriod(p.key)}
                className={cn(
                  'rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                  period === p.key
                    ? 'bg-card text-primary shadow-sm ring-1 ring-primary/20'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Hero net balance */}
          <div className="overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/25">
            <p className="text-sm text-primary-foreground/70">Solde nèt peryòd la</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">
              {stats.net >= 0 ? '+' : '−'}
              {formatShortHTG(Math.abs(stats.net))}
            </p>
            {stats.trend != null && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                {trendIcon}
                {stats.trend >= 0 ? '+' : ''}
                {stats.trend} % vs peryòd anvan
              </p>
            )}
          </div>

          {/* 4 stat cards */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              tone="success"
              icon={<ArrowDownLeft className="size-4" strokeWidth={2.5} />}
              label="Antre"
              value={formatShortHTG(stats.totalIn)}
              sub={`${creditCount(txs)} tranzaksyon · mwayèn ${formatShortHTG(Math.round(stats.avgIn))}`}
            />
            <StatCard
              tone="default"
              icon={<ArrowUpRight className="size-4" strokeWidth={2.5} />}
              label="Soti"
              value={formatShortHTG(stats.totalOut)}
              sub={`${txs.length - creditCount(txs)} tranzaksyon · mwayèn ${formatShortHTG(Math.round(stats.avgOut))}`}
            />
            <StatCard
              tone="primary"
              icon={<TrendingUp className="size-4" strokeWidth={2.5} />}
              label="Total volim"
              value={formatShortHTG(stats.totalIn + stats.totalOut)}
              sub={`${stats.count} tranzaksyon`}
            />
            <StatCard
              tone="accent"
              icon={<Clock className="size-4" strokeWidth={2.5} />}
              label="Mwayèn / tx"
              value={formatShortHTG(Math.round(stats.avgAll))}
              sub={`${stats.pending} an atant`}
            />
          </div>

          {/* Top payeurs */}
          {topPayers.list.length > 0 && (
            <>
              <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Top 5 moun k ap voye w lajan
              </p>
              <div className="space-y-2">
                {topPayers.list.map((p, i) => (
                  <div
                    key={p.name}
                    className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                          i === 0
                            ? 'bg-chart-4/20 text-chart-4'
                            : 'bg-secondary text-muted-foreground',
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
                      <span className="font-extrabold tabular-nums">{formatShortHTG(p.total)}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2 pl-10">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-success"
                          style={{ width: `${Math.round((p.total / topPayers.max) * 100)}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                        ×{p.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Peak hours */}
          <>
            <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Èdtan ki gen plis aktivite
            </p>
            <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <div className="flex h-28 items-end gap-1">
                {hours.counts.map((c, i) => {
                  const h = 6 + i
                  const isPeak = h === hours.peakHour && c > 0
                  return (
                    <div key={i} className="group relative flex flex-1 flex-col items-center gap-1">
                      <span
                        className={cn(
                          'w-full rounded-t-md transition-all',
                          isPeak ? 'bg-accent' : 'bg-primary/40 group-hover:bg-primary/70',
                        )}
                        style={{ height: `${Math.max((c / hours.max) * 88, c > 0 ? 6 : 2)}px` }}
                        title={`${h}h — ${c} tranzaksyon`}
                      />
                      {h % 4 === 2 ? (
                        <span className="text-[9px] font-medium text-muted-foreground">{h}h</span>
                      ) : (
                        <span className="text-[9px] opacity-0">·</span>
                      )}
                    </div>
                  )
                })}
              </div>
              <p className="mt-2 rounded-xl bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
                Pik : <span className="tabular-nums">{hours.peakHour}h</span> — se moman ou pi
                aktif.
              </p>
            </div>
          </>

          {/* Répartition par type */}
          {byType.length > 0 && (
            <>
              <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Repatisyon pa tip
              </p>
              <div className="space-y-2.5 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
                {byType.map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{row.label}</span>
                      <span className="font-bold tabular-nums">
                        {formatShortHTG(row.amount)} · {row.pct}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary/70"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Économies */}
          <>
            <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Ekonomi ou
            </p>
            <div className="rounded-2xl border border-success/20 bg-success/10 p-4">
              <p className="flex items-center gap-2 text-sm font-extrabold text-success">
                <PiggyBank className="size-5" />
                Ou ekonomize ~{formatShortHTG(savings.saved)}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Konpare ak frè tipik yon bank tradisyonèl (2 % + 50 HTG pa tranzaksyon) sou{' '}
                {savings.count} tranzaksyon. Frè piYès peryòd sa a :{' '}
                <span className="font-bold text-success">{formatShortHTG(savings.paid)}</span>.
              </p>
            </div>
          </>

          {/* Export button */}
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/70 py-4 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary active:scale-[0.98]"
          >
            <FileSpreadsheet className="size-4" />
            Ekspòte relevo a
          </button>

          <button
            onClick={back}
            className="w-full py-2 text-center text-sm font-semibold text-primary hover:underline"
          >
            Retounen
          </button>
        </div>
      </div>

      {/* Export sheet */}
      {exportOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setExportOpen(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-[piyes-rise_0.3s] relative rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <FileSpreadsheet className="size-5 text-primary" /> Ekspòte relevo a
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Peryòd : {periods.find((p) => p.key === period)!.label} · {stats.count} tranzaksyon
            </p>
            <button
              type="button"
              onClick={exportCsv}
              className="mt-5 flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Download className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1">
                <span className="block font-bold leading-tight">Telechaje CSV</span>
                <span className="block text-sm text-muted-foreground">Excel / Google Sheets</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExportOpen(false)
                window.print()
              }}
              className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-foreground">
                <Printer className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1">
                <span className="block font-bold leading-tight">Enprime / PDF</span>
                <span className="block text-sm text-muted-foreground">Via dyalòg enpresyon an</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function creditCount(txs: Transaction[]) {
  return txs.filter((t) => isCredit(t.type)).length
}

function StatCard({
  tone,
  icon,
  label,
  value,
  sub,
}: {
  tone: 'success' | 'default' | 'primary' | 'accent'
  icon: React.ReactNode
  label: string
  value: string
  sub: string
}) {
  const tones = {
    success: 'bg-success/10 border border-success/20',
    default: 'bg-secondary/60 border border-border/70',
    primary: 'bg-primary/8 border border-primary/10',
    accent: 'bg-accent/8 border border-accent/20',
  }
  const icons = {
    success: 'bg-success/15 text-success',
    default: 'bg-primary/12 text-primary',
    primary: 'bg-primary/15 text-primary',
    accent: 'bg-accent/15 text-accent',
  }
  return (
    <div className={cn('rounded-2xl p-4', tones[tone])}>
      <span className={cn('flex size-8 items-center justify-center rounded-full', icons[tone])}>
        {icon}
      </span>
      <p className="mt-2 text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-base font-extrabold tabular-nums leading-tight">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{sub}</p>
    </div>
  )
}