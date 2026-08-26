'use client'

import { useRef, useState } from 'react'
import {
  Share2,
  Check,
  Copy,
  FileDown,
  ImageDown,
  ArrowRight,
  Building2,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { txVisual } from '../transaction-row'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { copyText } from '@/lib/clipboard'
import { transactions } from '@/lib/data/transactions'
import { currentUser } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'
import { formatHTG, formatShortHTG, formatTxDate, isCredit, txLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

const methodLabel: Record<string, string> = {
  piyes: 'piYès',
  moncash: 'MonCash',
  bank: 'Bank',
  qr: 'QR kòd',
}

/** Note automatique par sous-type (port v0 receipt note) */
function autoNote(txType: string, method: string): string {
  if (method === 'qr') return 'Peman via QR kòd piYès.'
  if (txType === 'send') return 'Transfè piYès — zew frè.'
  if (txType === 'receive') return 'Resevisyon piYès — zew frè.'
  if (txType === 'deposit') return 'Depo konfime — lajan an kredite.'
  if (txType === 'withdraw') return 'Retrè pwosesis — lajan an debite.'
  if (txType === 'payment') return 'Peman sèvis konfime.'
  return ''
}

export function ReceiptScreen() {
  const { payload, back } = useNav()
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)
  const [exporting, setExporting] = useState<'pdf' | 'png' | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const tx = transactions.find((t) => t.id === payload.transactionId)
  const credit = tx ? isCredit(tx.type) : false
  const { Icon, tone } = txVisual(tx ?? {
    id: 'none',
    type: 'send',
    status: 'completed',
    amountHTG: 0,
    title: '',
    subtitle: '',
    method: 'piyes',
    dateISO: '',
    reference: '',
  })

  const copyRef = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  // ── Capture du DOM de la carte (html2canvas-pro : support oklch/Tailwind v4)
  const captureCard = async () => {
    const [{ default: html2canvas }] = await Promise.all([import('html2canvas-pro')])
    if (!cardRef.current) throw new Error('no-card')
    return html2canvas(cardRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    })
  }

  const downloadDataUrl = (dataUrl: string, filename: string) => {
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const shareFile = async (canvas: HTMLCanvasElement, filename: string) => {
    try {
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'))
      if (!blob) throw new Error('blob')
      const file = new File([blob], filename, { type: 'image/png' })
      // Web Share API level 2 : partage du vrai fichier si supporté.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Resi piYès',
          text: `Resi ${tx?.reference ?? ''}`,
        })
        return true
      }
    } catch {
      /* annulé ou non supporté → fallback download */
    }
    return false
  }

  const exportPdf = async () => {
    if (!tx) return
    setExporting('pdf')
    try {
      const [{ default: jsPDF }] = await Promise.all([
        import('jspdf'),
        Promise.resolve(null),
      ])
      const canvas = await captureCard()
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageW = pdf.internal.pageSize.getWidth()
      const margin = 12
      const imgW = pageW - margin * 2
      const imgH = (canvas.height * imgW) / canvas.width
      pdf.addImage(imgData, 'PNG', margin, margin, imgW, Math.min(imgH, 260))
      pdf.save(`resi-piyes-${tx.reference}.pdf`)
      showToast('PDF a telechaje!', 'success')
    } catch (err) {
      console.error('[receipt] export PDF failed:', err)
      showToast('Ekspòtasyon PDF pa reyisi.', 'error')
    } finally {
      setExporting(null)
    }
  }

  const exportPng = async () => {
    if (!tx) return
    setExporting('png')
    try {
      const canvas = await captureCard()
      const filename = `resi-piyes-${tx.reference}.png`
      const shared = await shareFile(canvas, filename)
      if (!shared) {
        downloadDataUrl(canvas.toDataURL('image/png'), filename)
        showToast('Imaj la telechaje!', 'success')
      }
    } catch (err) {
      console.error('[receipt] export PNG failed:', err)
      showToast('Ekspòtasyon imaj pa reyisi.', 'error')
    } finally {
      setExporting(null)
    }
  }

  if (!tx) {
    return (
      <div className="flex h-full flex-col bg-muted/40">
        <StatusBar dark />
        <ScreenHeader title="Resi" />
        <p className="mt-16 text-center text-muted-foreground">Resi pa jwenn.</p>
      </div>
    )
  }

  const hasBalances =
    tx.balanceBefore !== undefined && tx.balanceAfter !== undefined

  return (
    <div className="flex h-full flex-col bg-muted/40">
      <StatusBar dark />
      <ScreenHeader title="Resi" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6">
        {/* Receipt card — capturée pour PDF/PNG */}
        <div ref={cardRef}>
          <div className="mt-2 overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border">
            <div className="flex flex-col items-center border-b border-dashed border-border px-6 pb-6 pt-6 text-center">
              <span
                className={cn(
                  'flex size-14 items-center justify-center rounded-full',
                  tone === 'success' ? 'bg-success/12 text-success' : 'bg-primary/10 text-primary',
                )}
              >
                <Icon className="size-7" strokeWidth={2.2} />
              </span>
              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {txLabel(tx.type)} · {methodLabel[tx.method]}
              </p>
              <p
                className={cn(
                  'mt-1 text-4xl font-extrabold tabular-nums',
                  credit ? 'text-success' : 'text-foreground',
                )}
              >
                {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
              </p>
              {/* Note automatique par type (v0) */}
              <p className="mt-2 max-w-64 text-xs leading-relaxed text-muted-foreground">
                {autoNote(tx.type, tx.method)}
              </p>
            </div>

            <div className="divide-y divide-border px-6">
              <Row label="Non" value={tx.title} />
              {tx.counterpartyTag ? <Row label="Tag" value={tx.counterpartyTag} /> : null}
              <Row label="Tip" value={txLabel(tx.type)} />
              <Row label="Metòd" value={methodLabel[tx.method]} />
              <Row label="Dat" value={formatTxDate(tx.dateISO)} />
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
            </div>

            {/* Soldes avant / après (miroir BDD balance_before/after) */}
            {hasBalances ? (
              <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 px-6 py-4">
                <BalanceCell label="Avan" value={tx.balanceBefore!} />
                <span className="flex items-center justify-center text-muted-foreground">
                  <ArrowRight className={cn('size-4', credit && 'rotate-180')} />
                </span>
                <BalanceCell
                  label="Apre"
                  value={tx.balanceAfter!}
                  highlight
                  delta={tx.balanceAfter! - tx.balanceBefore!}
                />
              </div>
            ) : null}

            {/* Expéditeur / Bénéficiaire (port v0) */}
            <div className="grid grid-cols-2 gap-2 px-6 pb-5">
              <PartyCard
                role={credit ? 'Ekspeditè' : 'Benefisyè'}
                name={credit ? `${currentUser.fullName}` : tx.title}
                detail={credit ? currentUser.accountNumber ?? currentUser.tag : tx.counterpartyTag ?? methodLabel[tx.method]}
              />
              <PartyCard
                role={credit ? 'Benefisyè' : 'Ekspeditè'}
                name={credit ? tx.title : `${currentUser.fullName}`}
                detail={credit ? 'Kont piYès ou' : currentUser.accountNumber ?? currentUser.tag}
              />
            </div>

            {/* Reference */}
            <button
              onClick={copyRef}
              className="mx-6 mb-5 flex w-[calc(100%-3rem)] items-center justify-between rounded-2xl bg-secondary px-4 py-3 transition active:scale-[0.98]"
            >
              <div className="text-left">
                <p className="text-xs font-medium text-muted-foreground">Referans</p>
                <p className="font-mono text-sm font-semibold">{tx.reference}</p>
              </div>
              <span
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold',
                  copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
                )}
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                Kopye
              </span>
            </button>

            {/* Pied de resi de marque (port v0) */}
            <div className="border-t border-dashed border-border bg-secondary/40 px-6 py-4 text-center">
              <p className="flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-foreground">
                <Building2 className="size-3.5 text-primary" /> {appConfig.appName}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                sipò@piyes.ht · +509 3441 2288 · lun–sam 8h–18h
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">
                Resi sa a se yon dokiman ofisyèl piYès.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-3">
          <PrimaryButton
            onClick={async () => {
              const summary = `Resi piYès — ${formatHTG(
                credit ? tx.amountHTG : -tx.amountHTG,
                { withSign: true },
              )} · ${tx.title} · ${tx.reference}`
              try {
                if (navigator.share) {
                  await navigator.share({ title: 'Resi piYès', text: summary })
                  return
                }
              } catch {
                /* annulé par l'utilisateur -> rien */
              }
              const ok = await copyText(summary)
              showToast(ok ? 'Resi a kopye!' : 'Kopi pa reyisi.', ok ? 'success' : 'error')
            }}
          >
            <Share2 className="size-5" strokeWidth={2.2} />
            Pataje resi a
          </PrimaryButton>

          {/* Export PDF / PNG (port v0) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void exportPdf()}
              disabled={exporting !== null}
              className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card py-3.5 text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.98] disabled:opacity-50"
            >
              <FileDown className="size-4.5" />
              {exporting === 'pdf' ? 'N ap fè…' : 'PDF'}
            </button>
            <button
              type="button"
              onClick={() => void exportPng()}
              disabled={exporting !== null}
              className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card py-3.5 text-sm font-bold shadow-sm transition hover:bg-secondary active:scale-[0.98] disabled:opacity-50"
            >
              <ImageDown className="size-4.5" />
              {exporting === 'png' ? 'N ap fè…' : 'Imaj'}
            </button>
          </div>

          <PrimaryButton variant="secondary" onClick={back}>
            Fèmen
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-right text-[15px] font-semibold">{value}</span>
    </div>
  )
}

function BalanceCell({
  label,
  value,
  highlight,
  delta,
}: {
  label: string
  value: number
  highlight?: boolean
  delta?: number
}) {
  return (
    <div
      className={cn(
        'rounded-2xl px-4 py-3 text-center',
        highlight ? 'bg-primary/6 ring-1 ring-primary/20' : 'bg-secondary/60',
      )}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          'mt-0.5 text-sm font-extrabold tabular-nums',
          highlight && 'text-primary',
        )}
      >
        {formatShortHTG(value)}
      </p>
      {highlight && delta !== undefined && delta !== 0 ? (
        <p
          className={cn(
            'text-[11px] font-bold tabular-nums',
            delta > 0 ? 'text-success' : 'text-destructive',
          )}
        >
          {delta > 0 ? '+' : ''}
          {formatShortHTG(delta)}
        </p>
      ) : null}
    </div>
  )
}

function PartyCard({
  role,
  name,
  detail,
}: {
  role: string
  name: string
  detail: string
}) {
  return (
    <div className="rounded-2xl bg-secondary/60 px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {role}
      </p>
      <p className="mt-0.5 truncate text-sm font-bold">{name}</p>
      <p className="truncate font-mono text-[11px] text-muted-foreground">{detail}</p>
    </div>
  )
}
