'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Clock,
  Delete,
  LayoutGrid,
  BarChart3,
  ArrowLeftRight,
  FileText,
  GraduationCap,
  Divide,
  X,
  Minus,
  Plus,
  Equal,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { intlCountries } from '@/lib/data/international'
import { cn } from '@/lib/utils'

type HistoryEntry = { formula: string; result: string }

const HISTORY_KEY = 'piyes-calc-history'
const MAX_HISTORY = 3

const tools = [
  { key: 'analysis', label: 'Analiz', icon: BarChart3, screen: 'report' as const },
  { key: 'statements', label: 'Relevo', icon: FileText, screen: 'report' as const },
  { key: 'credit', label: 'Kredi', icon: GraduationCap, screen: 'help-center' as const },
]

// ============================================================ Logique calcul (portée de la v0)

const OPERATORS = ['+', '-', '*', '/', '%']

/** Dernier caractère est-il un opérateur ? */
const isLastCharOperator = (expr: string): boolean =>
  !!expr && OPERATORS.includes(expr.slice(-1))

/**
 * Recursive descent parser — gère +, -, *, /, %, parenthèses, décimaux,
 * minus unaire. Aucun eval / new Function : compatible CSP stricte.
 */
function evaluateExpression(input: string): number | null {
  // Normalisation (comme la v0)
  let expr = input
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '.')
    .replace(/%/g, '/100')

  // Nettoyer les doubles opérateurs (8--2 → 8+2, 5**3 → 5*3)
  expr = expr
    .replace(/--/g, '+')
    .replace(/\+\+/g, '+')
    .replace(/\*{2,}/g, '*')
    .replace(/\/{2,}/g, '/')

  // Opérateur final orphelin (« 5+ » → « 5 »)
  while (expr.length > 1 && isLastCharOperator(expr)) expr = expr.slice(0, -1)

  if (!expr || !/^[0-9+\-*/().\s]+$/.test(expr)) return null

  const tk = expr.replace(/\s/g, '').match(/(\d+\.?\d*|[+\-*/()])/g)
  if (!tk) return null
  let pos = 0

  const peek = () => tk[pos]
  const consume = () => tk[pos++]

  function parseExpression(): number | null {
    let left = parseTerm()
    if (left === null) return null
    while (peek() === '+' || peek() === '-') {
      const op = consume()
      const right = parseTerm()
      if (right === null) return null
      left = op === '+' ? left + right : left - right
    }
    return left
  }

  function parseTerm(): number | null {
    let left = parseFactor()
    if (left === null) return null
    while (peek() === '*' || peek() === '/') {
      const op = consume()
      const right = parseFactor()
      if (right === null) return null
      if (op === '/' && right === 0) return null // division par zéro
      left = op === '*' ? left * right : left / right
    }
    return left
  }

  function parseFactor(): number | null {
    const token = peek()
    if (!token) return null

    if (token === '(') {
      consume()
      const inner = parseExpression()
      if (inner === null || peek() !== ')') return null
      consume()
      return inner
    }

    if (token === '-') {
      consume()
      const val = parseFactor()
      return val === null ? null : -val
    }

    if (/^\d/.test(token)) {
      consume()
      return parseFloat(token)
    }

    return null
  }

  const result = parseExpression()
  if (pos < tk.length) return null
  return result !== null && Number.isFinite(result) ? result : null
}

function formatCalcResult(value: number): string {
  return String(parseFloat(value.toFixed(6)))
}

function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as HistoryEntry[]
  } catch {
    return []
  }
}

// ============================================================ Écran

export function FinancialToolsScreen() {
  const { push } = useNav()
  const [formula, setFormula] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const [hasError, setHasError] = useState(false)
  const [isEvaluated, setIsEvaluated] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory)
  const [showTools, setShowTools] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showConverter, setShowConverter] = useState(false)
  // Convertisseur intégré
  const [convFrom, setConvFrom] = useState(intlCountries[0])
  const [convAmount, setConvAmount] = useState('1000')

  // Restaurer l'état au retour depuis request-payment (comme la v0)
  useEffect(() => {
    try {
      const savedFormula = sessionStorage.getItem('calc_formula')
      const savedResult = sessionStorage.getItem('calc_result')
      if (savedFormula !== null && savedResult !== null) {
        setFormula(savedFormula)
        setResult(savedResult || null)
        setIsEvaluated(true)
        sessionStorage.removeItem('calc_formula')
        sessionStorage.removeItem('calc_result')
      }
    } catch {
      /* noop */
    }
  }, [])

  // Calcul live à chaque changement de formule
  useEffect(() => {
    if (!formula) {
      setResult(null)
      setHasError(false)
      return
    }
    const n = evaluateExpression(formula)
    if (n !== null) {
      setResult(formatCalcResult(n))
      setHasError(false)
    }
    // formule incomplète pendant la saisie : on garde l'ancien résultat affiché
  }, [formula])

  /** Saisie d'un chiffre / point / opérateur — validations v0 */
  const handleInput = (val: string) => {
    const isOperator = OPERATORS.includes(val)

    // Deux opérateurs consécutifs : remplacer le dernier
    if (isOperator && isLastCharOperator(formula)) {
      setFormula((prev) => prev.slice(0, -1) + val)
      return
    }

    // Pas d'opérateur au début (sauf « - » pour les négatifs)
    if (!formula && isOperator && val !== '-') return

    if (isEvaluated) {
      // Chiffre / ( / point → nouvelle formule ; opérateur → continuer sur le résultat
      if (!isOperator) {
        setFormula(val === '.' ? '0.' : val)
      } else {
        setFormula((result ?? '0') + val)
      }
      setIsEvaluated(false)
      return
    }

    // Point décimal : un seul par nombre courant
    if (val === '.') {
      const currentNumber = formula.split(/[+\-*/()%]/).pop() ?? ''
      if (currentNumber.includes('.')) return
      if (!currentNumber) {
        setFormula((f) => f + '0.')
        return
      }
    }

    setFormula((f) => f + val)
  }

  /** Parenthèse intelligente (v0) : ferme si possible, sinon ouvre */
  const handleParenthesis = () => {
    if (isEvaluated) {
      setFormula(`(${result ?? '0'}`)
      setIsEvaluated(false)
      return
    }
    const openCount = (formula.match(/\(/g) ?? []).length
    const closeCount = (formula.match(/\)/g) ?? []).length
    const lastChar = formula.slice(-1)
    if (openCount > closeCount && (/\d|\)/.test(lastChar) || formula === '')) {
      handleInput(')')
    } else {
      // « ( » après un chiffre → multiplication implicite impossible dans notre
      // parser : on insère « *( » pour rester mathématiquement correct.
      if (/\d|\)/.test(lastChar)) setFormula((f) => f + '*(')
      else setFormula((f) => f + '(')
    }
  }

  /** ± (v0 amélioré) : bascule le signe du dernier nombre */
  const handlePlusMinus = () => {
    if (isEvaluated) {
      const r = result ?? ''
      const flipped = r.startsWith('-') ? r.slice(1) : `-${r}`
      setFormula(flipped)
      setResult(flipped)
      setIsEvaluated(false)
      return
    }
    if (formula.endsWith('*-1')) {
      // toggle retour
      setFormula((f) => f.slice(0, -3))
      return
    }
    if (formula.endsWith('-') || !formula) {
      setFormula((f) => `${f}-`)
      return
    }
    setFormula((f) => `${f}*-1`)
  }

  const handleClear = () => {
    setFormula('')
    setResult(null)
    setHasError(false)
    setIsEvaluated(false)
  }

  const handleBackspace = () => {
    if (isEvaluated) {
      setIsEvaluated(false)
      return
    }
    setFormula((f) => f.slice(0, -1))
  }

  /** = (v0) : évalue, historise, passe en mode « évalué » */
  const equals = () => {
    if (!formula) return
    const n = evaluateExpression(formula)
    if (n === null) {
      setHasError(true)
      return
    }
    const resStr = formatCalcResult(n)
    setResult(resStr)
    setIsEvaluated(true)

    const entry = { formula, result: resStr }
    const next = [entry, ...history].slice(0, MAX_HISTORY)
    setHistory(next)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
    } catch {
      /* noop */
    }
  }

  // ------------------------------------------------------------- Affichage clavier
  const prettyFormula = formula
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−')

  type KeyDef =
    | { kind: 'char'; value: string; label: React.ReactNode; variant: 'number' | 'operator' | 'clear' }
    | { kind: 'paren'; variant: 'operator' }
    | { kind: 'plusminus'; variant: 'number' }
    | { kind: 'equals'; variant: 'primary' }

  const keypad: KeyDef[] = [
    { kind: 'char', value: 'C', label: 'C', variant: 'clear' },
    { kind: 'paren', variant: 'operator' },
    { kind: 'char', value: '%', label: '%', variant: 'operator' },
    { kind: 'char', value: '/', label: <Divide className="size-5" strokeWidth={2.4} />, variant: 'operator' },

    { kind: 'char', value: '7', label: '7', variant: 'number' },
    { kind: 'char', value: '8', label: '8', variant: 'number' },
    { kind: 'char', value: '9', label: '9', variant: 'number' },
    { kind: 'char', value: '*', label: <X className="size-5" strokeWidth={2.4} />, variant: 'operator' },

    { kind: 'char', value: '4', label: '4', variant: 'number' },
    { kind: 'char', value: '5', label: '5', variant: 'number' },
    { kind: 'char', value: '6', label: '6', variant: 'number' },
    { kind: 'char', value: '-', label: <Minus className="size-5" strokeWidth={2.4} />, variant: 'operator' },

    { kind: 'char', value: '1', label: '1', variant: 'number' },
    { kind: 'char', value: '2', label: '2', variant: 'number' },
    { kind: 'char', value: '3', label: '3', variant: 'number' },
    { kind: 'char', value: '+', label: <Plus className="size-5" strokeWidth={2.4} />, variant: 'operator' },

    { kind: 'plusminus', variant: 'number' },
    { kind: 'char', value: '0', label: '0', variant: 'number' },
    { kind: 'char', value: '.', label: ',', variant: 'number' },
    { kind: 'equals', variant: 'primary' },
  ]

  const pressKey = (k: KeyDef) => {
    switch (k.kind) {
      case 'char':
        if (k.value === 'C') return handleClear()
        return handleInput(k.value)
      case 'paren':
        return handleParenthesis()
      case 'plusminus':
        return handlePlusMinus()
      case 'equals':
        return equals()
    }
  }

  const keyAria = (k: KeyDef): string => {
    if (k.kind === 'paren') return 'Parentez'
    if (k.kind === 'plusminus') return 'Pli-mwen'
    if (k.kind === 'equals') return 'Egal'
    if (k.value === 'C') return 'Efase tout'
    return typeof k.label === 'string' ? k.label : 'Operatè'
  }

  const numericValue = result ? Number(result) || 0 : 0

  const converted = convAmount
    ? (Number(convAmount.replace(/[^\d.]/g, '')) || 0) * convFrom.ratePerHTG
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
        <p
          className={cn(
            'min-h-6 break-all font-mono transition-all',
            isEvaluated
              ? 'text-sm font-semibold text-muted-foreground'
              : 'text-sm text-muted-foreground',
          )}
        >
          {(prettyFormula || '0') + '\u00A0'}
        </p>
        <p
          className={cn(
            'mt-1 truncate text-4xl font-extrabold tabular-nums transition-all duration-300',
            isEvaluated && 'text-primary',
            hasError && 'text-destructive',
          )}
        >
          {hasError ? 'Erè' : result !== null ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 }).format(Number(result)) : '—'}
        </p>
      </div>

      {/* History + backspace bar */}
      <div className="mt-3 flex items-center justify-between border-b border-border px-6 pb-3">
        <button
          type="button"
          onClick={() => setShowHistory(true)}
          aria-label="Istwa"
          className={cn(
            'flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95',
            history.length > 0
              ? 'bg-secondary text-muted-foreground hover:text-primary'
              : 'bg-secondary/60 text-muted-foreground/40',
          )}
        >
          <Clock className="size-3.5" />
          {history.length > 0
            ? `${history[0].formula.replace(/\*/g, '×')} = ${history[0].result}`
            : 'Istwa vid'}
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Efase"
          className="flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-all hover:text-destructive active:scale-90"
        >
          <Delete className="size-4.5" />
        </button>
      </div>

      {/* Keypad */}
      <div className="mt-auto px-4 pb-4">
        <div className="grid grid-cols-4 gap-2">
          {keypad.map((k, i) => (
            <button
              key={i}
              type="button"
              onClick={() => pressKey(k)}
              aria-label={keyAria(k)}
              className={cn(
                'flex h-14 select-none items-center justify-center rounded-2xl text-lg font-bold transition-all active:scale-95',
                k.variant === 'primary' &&
                  'bg-primary text-primary-foreground shadow-lg shadow-primary/25',
                k.variant === 'operator' && 'bg-secondary text-primary',
                k.variant === 'clear' && 'bg-destructive/10 text-destructive',
                k.variant === 'number' && 'bg-card ring-1 ring-border',
              )}
            >
              {k.kind === 'equals' ? (
                <Equal className="size-6" strokeWidth={2.4} />
              ) : k.kind === 'paren' ? (
                '( )'
              ) : k.kind === 'plusminus' ? (
                '±'
              ) : (
                k.label
              )}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <PrimaryButton
            disabled={!result || numericValue <= 0}
            onClick={() => {
              try {
                // Sauvegarde pr restaurer au retour (flux v0)
                sessionStorage.setItem('calc_formula', formula)
                sessionStorage.setItem('calc_result', result ?? '')
              } catch {
                /* noop */
              }
              push('request-payment', { amount: numericValue })
            }}
          >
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

            {/* Konvètisè devises — inline */}
            <button
              type="button"
              onClick={() => setShowConverter(true)}
              className="flex flex-col items-start gap-3 rounded-2xl bg-secondary p-4 text-left transition active:scale-[0.97]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ArrowLeftRight className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-bold">Konvètisè</span>
            </button>
          </div>
        </Sheet>
      ) : null}

      {/* Converter sheet */}
      {showConverter ? (
        <Sheet onClose={() => setShowConverter(false)}>
          <h2 className="text-lg font-extrabold">Konvètisè devises</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Konvèti goud (HTG) vè yon lòt deviz — ta endikatif.
          </p>

          {/* Montant HTG */}
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Montan (HTG)</span>
            <input
              inputMode="decimal"
              value={convAmount}
              onChange={(e) => setConvAmount(e.target.value.replace(/[^\d.,]/g, '').replace(',', '.'))}
              placeholder="1000"
              className="h-13 w-full rounded-2xl border border-input bg-card px-4 font-mono font-medium outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
            />
          </label>

          {/* Devise cible */}
          <p className="mb-2 mt-4 text-sm font-semibold">Konvèti vè</p>
          <div className="grid grid-cols-3 gap-2">
            {intlCountries.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setConvFrom(c)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl border-2 py-2.5 text-xs font-bold transition-all active:scale-95',
                  convFrom.id === c.id ? 'border-primary bg-primary/5' : 'border-transparent bg-secondary',
                )}
              >
                <span className="text-lg">{c.flag}</span>
                {c.currency}
              </button>
            ))}
          </div>

          {/* Résultat */}
          <div className="mt-4 rounded-2xl bg-secondary px-4 py-3.5 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              {new Intl.NumberFormat('fr-FR').format(Number(convAmount.replace(/[^\d.]/g, '')) || 0)} HTG =
            </p>
            <p className="mt-1 text-2xl font-extrabold text-primary tabular-nums">
              {new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(converted)}{' '}
              {convFrom.currency}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              1 HTG = {convFrom.ratePerHTG} {convFrom.currency} (ta endikatif)
            </p>
          </div>
        </Sheet>
      ) : null}

      {/* History sheet */}
      {showHistory ? (
        <Sheet onClose={() => setShowHistory(false)}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Istwa kalkil ({MAX_HISTORY})</h2>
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
                    // Restaurer l'opération sélectionnée (v0)
                    setFormula(h.formula)
                    setResult(h.result)
                    setIsEvaluated(true)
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
