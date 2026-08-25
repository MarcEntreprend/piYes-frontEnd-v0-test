'use client'

 import { useState } from 'react'
 import { useToast } from '../toast'
 import { RefreshCcw, CheckCircle2, Terminal } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { linkedAccounts } from '@/lib/data/banks'
import { appConfig } from '@/lib/data/config'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function AdvancedScreen() {
  const [gated, setGated] = useState(false)
  const [debugId, setDebugId] = useState('')
  const [debugResult, setDebugResult] = useState<string | null>(null)
  const [debugError, setDebugError] = useState(false)
  const { showToast } = useToast()

  const health = appConfig.apiHealth

  const decrypt = () => {
    const found = appConfig.debugIdMap[debugId.trim()]
    if (found) {
      setDebugResult(found)
      setDebugError(false)
    } else {
      setDebugResult(null)
      setDebugError(true)
    }
  }

  // Gate : PIN requis avant d'exposer les outils de debug.
  if (gated) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Paramèt avanse" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <p className="max-w-60 text-sm text-muted-foreground">
            Zòn sa a se pou devlopè sèlman. Antre PIN ou pou kontinye.
          </p>
          <PrimaryButton className="mt-6" onClick={() => setGated(true)}>
            Antre PIN
          </PrimaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt avanse" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Accounts */}
        <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Kont yo</h2>
        <div className="mt-3 flex flex-col gap-3">
          {linkedAccounts.map((a) => (
            <div key={a.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="font-bold leading-tight">{a.name}</p>
              <p className="mt-0.5 break-all font-mono text-xs text-muted-foreground">{a.id}</p>
              {a.balanceHTG != null ? (
                <p className="mt-1 text-sm font-bold tabular-nums text-primary">
                  {formatShortHTG(a.balanceHTG)}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        {/* Health */}
        <h2 className="mt-6 text-xs font-bold uppercase tracking-wide text-muted-foreground">Sante sèvis la</h2>
        <div className="mt-3 rounded-2xl bg-secondary p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={cn('size-4', health.status === 'ok' ? 'text-success' : 'text-destructive')}
            />
            <span className={cn('text-sm font-bold', health.status === 'ok' ? 'text-success' : 'text-destructive')}>
              {health.status === 'ok' ? 'Operational' : 'Degrade'}
            </span>
          </div>
          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            <span>{health.version}</span>
            <span>uptime {health.uptime}</span>
          </div>
          {/* Vider le cache */}
          <button
            type="button"
            onClick={() => {
              const keys = [
                'piyes-calc-history',
                'piyes-cards',
                'piyes-manual-contacts',
                'piyes-active-withdrawals',
                'piyes-intl-beneficiaries',
                'piyes-recent-searches',
              ]
              keys.forEach((k) => localStorage.removeItem(k))
              showToast('Cache vide!', 'success')
            }}
            className="mt-3 w-full rounded-2xl border border-border/70 bg-card py-2.5 text-sm font-medium text-primary transition hover:bg-secondary active:scale-95"
          >
            Vider le cache
          </button>
        </div>

        {/* Debug */}
        <h2 className="mt-6 text-xs font-bold uppercase tracking-wide text-muted-foreground">Debug</h2>
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <label className="flex items-center gap-2 rounded-xl border border-input px-3 focus-within:border-primary">
            <input
              value={debugId}
              onChange={(e) => setDebugId(e.target.value)}
              placeholder="Kole yon ID (egz. acct_001)"
              className="h-11 w-full bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground/70"
            />
            <button
              type="button"
              onClick={decrypt}
              aria-label="Dechifre"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition active:scale-90"
            >
              <RefreshCcw className="size-4" />
            </button>
          </label>

          {debugResult || debugError ? (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-black p-3">
              <Terminal className="mt-0.5 size-4 shrink-0 text-neutral-500" />
              <p
                className={cn(
                  'break-all font-mono text-xs',
                  debugError ? 'text-red-400' : 'text-green-400',
                )}
              >
                {debugError ? `ERR: ID « ${debugId} » pa rekonèt.` : debugResult}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
