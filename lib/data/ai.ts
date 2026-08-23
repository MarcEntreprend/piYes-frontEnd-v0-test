import { mockAiError } from '@/data'
import type { ParsedTransaction } from '@/lib/types'

// Local rule-based parser — stand-in for the v0 aiService (DeepSeek) until the
// backend is wired. Same contract: parse → rephrased (editable) → confirm.
const AMOUNT_RE = /(\d[\d\s.,]{0,9})\s*(goud|gourdes?|htg)?/i
const RECEIVE_RE = /\b(mande|mandé|demand|demann|reklam)\b/i
const TRANSFER_RE = /\b(voye|paye|paie|vireman|virement|transfer(?:e|e)?|ban)\b/i
// « bay X », « pou X », « pou lekòl… », « à X », trailing name
const CONTACT_RE =
  /(?:\b(?:bay|pou|pour|à|nan|to)\s+([A-Za-zÀ-ÿ' -]{2,30}?))\s*$|[Vv]oye\s+\d[\d\s.,]*\s*\w*\s+(.+)$/i

function extractAmount(text: string): number | null {
  const m = text.match(AMOUNT_RE)
  if (!m) return null
  const n = Number(m[1].replace(/[\s.,]/g, ''))
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null
}

export async function parseAiMessage(raw: string): Promise<ParsedTransaction> {
  // Simulated latency of the remote model.
  await new Promise((r) => setTimeout(r, 700))
  const text = raw.trim()
  if (!text) return mockAiError

  const amount = extractAmount(text)
  const isReceive = RECEIVE_RE.test(text)
  const isTransfer = TRANSFER_RE.test(text)

  let contact: string | undefined
  const cm = text.match(CONTACT_RE)
  if (cm) contact = (cm[1] ?? cm[2])?.trim()
  if (!contact) {
    const words = text.replace(/\d+/g, ' ').split(/\s+/).filter(Boolean)
    const stop = new Set(['voye', 'mande', 'mandé', 'paye', 'paie', 'vireman', 'virement', 'goud', 'gourde', 'gourdes', 'htg', 'de', 'de_', 'nan', 'bay', 'pou', 'ak'])
    const candidate = [...words].reverse().find((w) => w.length >= 3 && !stop.has(w.toLowerCase()))
    if (candidate) contact = candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase()
  }

  if (!amount || (!isReceive && !isTransfer)) return mockAiError

  const type = isReceive ? ('receive' as const) : ('transfer' as const)
  return {
    type,
    amount,
    contact,
    rephrased: isReceive
      ? `Mande ${new Intl.NumberFormat('fr-FR').format(amount)} HTG soti nan ${contact ?? '—'}`
      : `Voye ${new Intl.NumberFormat('fr-FR').format(amount)} HTG bay ${contact ?? '—'}`,
  }
}
