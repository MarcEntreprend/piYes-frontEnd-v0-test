'use client'

import { useMemo, useState } from 'react'
import {
  Clock,
  Delete,
  LayoutGrid,
  BarChart3,
  ArrowLeftRight,
  FileText,
  GraduationCap,
  X,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { cn } from '@/lib/utils'

type HistoryEntry = { formula: string; result: string }

const HISTORY_KEY = 'piyes-calc-history'

const tools = [
  { key: 'analysis', label: 'Analiz', icon: BarChart3, screen: 'report' as const },
  { key: 'converter', label: 'Konvètisè', icon: ArrowLeftRight, screen: 'advanced' as const },
  { key: 'statements', label: 'Relevo', icon: FileText, screen: 'report' as const },
  { key: 'credit', label: 'Kredi', icon: GraduationCap, screen: 'help-center' as const },
]

// Whitelist : chiffres, opérateurs de base, parenthèses, séparateur décimal.
const SAFE_EXPR = /^[0-9+\-*/().,\s]+$/

function evaluate(formula: string): string | null {
  const clean = formula.replace(/,/g, '.').replace(/\s/g, '')
  if (!clean || !SAFE_EXPR.test(clean)) return null
  try {
    // eslint-disable-next-line no-new-func
    const value = Function(`"use strict"; return (${clean})`)() as unknown
    if (typeof value !== 'number' || !Number.isFinite(value)) return null
    return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 }).format(value)
  } catch {
    return null
  }
}

function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as HistoryEntry[]
  } catch {
    return []
  }
}

export function FinancialToolsScreen() {
  const { push } = useNav()
  const [formula, setFormula] = useState('')
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory)
  const [showTools, setShowTools] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const result = useMemo(() => evaluate(formula), [formula])

  const pressKey = (key: string) => {
    setFormula((f) => f + key)
  }

  const equals = () => {
    if (!result) return
    const entry = { formula, result }
    const next = [entry, ...history].slice(0, 5)
    setHistory(next)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
    setFormula(result.replace(/\s/g, ''))
  }
  const keys = [
    ['C', '(', ')', '%'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['N', '0', ',', '='],
  ]

  const keyValue = (key: string) => {
    if (key === 'C') return setFormula('')
    if (key === 'N')
      return setFormula((f) => (f.startsWith('-') ? f.slice(1) : `-${f}`))
    if (key === '=') return equals()
    pressKey(key === '*' ? '*' : key)
  }

  const keyLabel = (key: string) =>
    key === '*' ? '×' : key === '/' ? '÷' : key === '-' ? '−' : key === 'N' ? '±' : key

  const numericValue = result
    ? Number(result.replace(/[^\d.,+-]/g, '').replace(/,/g, '.'))
    : 0

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title="Kalkilatris"
        right={
          <button
            type="button"
            onClick={() => setShowTools(true)}
            aria-label="Lòt zouti"
            className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
          >
            <LayoutGrid className="size-5" strokeWidth={2.2} />
          </button>
        }
      />

      {/* Display */}
      <div className="px-6 pt-4 text-right">
        <p className="min-h-6 break-all font-mono text-sm text-muted-foreground">
          {formula.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−') || '\u00A0'}
        </p>
        <p className="mt-1 truncate text-4xl font-extrabold tabular-nums">{result ?? '—'}</p>
      </div>

      {/* History + backspace bar */}
      <div className="mt-3 flex items-center justify-between px-6">
        <button
          type="button"
          onClick={() => setShowHistory(true)}
          aria-label="Istwa"
          className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground transition active:scale-95"
        >
          <Clock className="size-3.5" />
          {history.length > 0
            ? `${history[0].formula.replace(/\*/g, '×')} = ${history[0].result}`
            : 'Istwa vid'}
        </button>
        <button
          type="button"
          onClick={() => setFormula((f) => f.slice(0, -1))}
          aria-label="Efase"
          className="flex size-9 items-center justify-center rounded-full bg-secondary text-destructive transition active:scale-90"
        >
          <Delete className="size-4.5" />
        </button>
      </div>

      {/* Keypad */}
      <div className="mt-auto px-4 pb-4">
        <div className="grid grid-cols-4 gap-2">
          {keys.flat().map((key) => {
            const isOp = ['C', '(', ')', '%', '*', '-', '+', '=', 'N'].includes(key)
            return (
              <button
                key={key}
                type="button"
                onClick={() => keyValue(key)}
                aria-label={key === '=' ? 'Egal' : keyLabel(key)}
                className={cn(
                  'flex h-14 items-center justify-center rounded-2xl text-lg font-bold transition-all active:scale-95',
                  key === '=' && 'bg-primary text-primary-foreground shadow-lg shadow-primary/25',
                  isOp && key !== '=' && 'bg-secondary text-primary',
                  !isOp && key !== '=' && 'bg-card ring-1 ring-border',
                )}
              >
                {keyLabel(key)}
              </button>
            )
          })}
        </div>

        <div className="mt-4">
          <PrimaryButton disabled={!result} onClick={() => push('request-payment', { amount: numericValue })}>
            Enkase lajan an
          </PrimaryButton>
        </div>
      </div>

      {/* Tools sheet */}
      {showTools ? (
        <Sheet onClose={() => setShowTools(false)}>
          <h2 className="text-lg font-extrabold">Lòt zouti finansye</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {tools.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => push(t.screen)}
                className="flex flex-col items-start gap-3 rounded-2xl bg-secondary p-4 text-left transition active:scale-[0.97]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <t.icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="text-sm font-bold">{t.label}</span>
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}

      {/* History sheet */}
      {showHistory ? (
        <Sheet onClose={() => setShowHistory(false)}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Istwa kalkil</h2>
            <button
              type="button"
              onClick={() => {
                setHistory([])
                localStorage.removeItem(HISTORY_KEY)
              }}
              aria-label="Vide istwa"
              className="text-sm font-semibold text-destructive"
            >
              Vide
            </button>
          </div>
          {history.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Istwa a vid.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {history.map((h, i) => (
                <button
                  key={`${h.formula}-${i}`}
                  type="button"
                  onClick={() => {
                    setFormula(h.result.replace(/\s/g, ''))
                    setShowHistory(false)
                  }}
                  className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-left transition active:scale-[0.98]"
                >
                  <span className="font-mono text-sm text-muted-foreground">
                    {h.formula.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−')}
                  </span>
                  <span className="font-bold tabular-nums">= {h.result}</span>
                </button>
              ))}
            </div>
          )}
        </Sheet>
      ) : null}
    </div>
  )
}

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative max-h-[75%] overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Fèmen"
          className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full bg-secondary transition active:scale-90"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  )
}
