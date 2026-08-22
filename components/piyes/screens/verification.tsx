'use client'

import { useState } from 'react'
import {
  BadgeCheck,
  Search,
  AlertTriangle,
  ScanLine,
  Share2,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { transactions } from '@/lib/data/transactions'
import { formatHTG, formatTxDate } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Vérifier l'authenticité d'un reçu par sa référence externe
 * (v0 Verification.tsx — GET /transactions/resolve/{key} côté mock).
 */
export function VerificationScreen() {
  const { back } = useNav()
  const { showToast } = useToast()
  const [ref, setRef] = useState('')
  const [checking, setChecking] = useState(false)
  const [resultId, setResultId] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  const tx = transactions.find((t) => t.id === resultId)

  const verify = () => {
    const q = ref.trim().toLowerCase()
    if (!q) return
    setChecking(true)
    setNotFound(false)
    setTimeout(() => {
      setChecking(false)
      const found = transactions.find(
        (t) =>
          t.reference.toLowerCase() === q ||
          (t.reference.toLowerCase().includes(q) && q.length >= 6),
      )
      if (found) {
        setResultId(found.id)
        showToast('Resi a otentik!', 'success')
      } else {
        setResultId(null)
        setNotFound(true)
      }
    }, 700)
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Verifye yon resi" onBack={back} />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Recherche */}
        <div className="mt-2 flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
          <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          <input
            value={ref}
            onChange={(e) => {
              setRef(e.target.value)
              setResultId(null)
              setNotFound(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && verify()}
            placeholder="PY-8842-AK21"
            className="h-13 w-full bg-transparent font-mono text-sm font-semibold uppercase outline-none placeholder:text-muted-foreground/50"
          />
          <button
            type="button"
            onClick={() => {
              // Simulation scan caméra (v0 simulateScan).
              const sample = transactions[0].reference
              setRef(sample)
              showToast('Kòd scanne — n ap verifye…', 'info')
            }}
            aria-label="Scanne kòd la"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition active:scale-90"
          >
            <ScanLine className="size-4.5" strokeWidth={2.2} />
          </button>
        </div>

        <PrimaryButton className="mt-4" disabled={!ref.trim() || checking} onClick={verify}>
          {checking ? 'N ap verifye…' : 'Verifye resi a'}
        </PrimaryButton>

        {/* Erreur */}
        {notFound ? (
          <div className="mt-6 rounded-2xl bg-destructive/8 p-4 text-center ring-1 ring-destructive/25">
            <AlertTriangle className="mx-auto size-8 text-destructive" />
            <p className="mt-2 font-extrabold text-destructive">Resi pa jwenn</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              « {ref.toUpperCase()} » pa koresponn ak okenn tranzaksyon piYès. Tcheke referans lan.
            </p>
          </div>
        ) : null}

        {/* Résultat */}
        {tx ? (
          <div className="mt-6 overflow-hidden rounded-3xl bg-card ring-1 ring-success/30">
            <div className="flex items-center gap-3 bg-success/10 px-5 py-3.5 text-success">
              <BadgeCheck className="size-6" strokeWidth={2.2} />
              <p className="font-extrabold">Reçou otantik</p>
            </div>
            <div className="divide-y divide-border px-5">
              <Row label="Montan" value={formatHTG(tx.amountHTG)} bold />
              <Row label="Tip" value={tx.title} />
              <Row label="Dat" value={formatTxDate(tx.dateISO)} />
              <Row label="Metòd" value={tx.method} />
              <Row
                label="Estati"
                value={
                  tx.status === 'completed'
                    ? 'Konplete'
                    : tx.status === 'pending'
                      ? 'An atant'
                      : 'Echwe'
                }
              />
              <Row label="Referans" value={tx.reference} mono />
            </div>
            <button
              type="button"
              onClick={() => showToast('Resi a pataje (demo).', 'info')}
              className="flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold text-primary transition active:bg-secondary"
            >
              <Share2 className="size-4" /> Pataje verifikasyon an
            </button>
          </div>
        ) : null}

        {!tx && !notFound && !checking ? (
          <p className="mt-6 rounded-2xl bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
            Chak tranzaksyon piYès gen yon referans inik. Antre l oswa scanne QR resi a pou wè si
            li otentik — itil lè ou achte ak yon machann.
          </p>
        ) : null}
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  bold,
  mono,
}: {
  label: string
  value: string
  bold?: boolean
  mono?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium capitalize text-muted-foreground">{label}</span>
      <span
        className={cn(
          'truncate text-right text-[15px] font-semibold',
          bold && 'text-lg font-extrabold',
          mono && 'font-mono text-xs',
        )}
      >
        {value}
      </span>
    </div>
  )
}
