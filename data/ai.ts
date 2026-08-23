// Mock data for the AI assistant domain (v0 aiService — DeepSeek).
// Local rule-based parsing replaces the remote model until the backend is wired.
import type { ParsedTransaction } from './types'

// --------------------------------------- aiService.parseMessage (POST)

export const mockParsedExamples: Record<string, ParsedTransaction> = {
  'Voye 500 goud bay Ronald': {
    type: 'transfer',
    amount: 500,
    contact: 'Ronald',
    rephrased: 'Voye 500 HTG bay Ronald',
  },
  'Mande Sarah 1250 gourdes': {
    type: 'receive',
    amount: 1250,
    contact: 'Sarah',
    rephrased: 'Mande 1250 HTG soti nan Sarah',
  },
}

export const mockAiError: ParsedTransaction = {
  type: 'error',
  rephrased:
    'M pa konprann demann lan. Presize yon montan ak yon non — egzanp : « Voye 500 goud bay Ronald ».',
}

// ------------------------------------------------- voice transcriptions

export const mockVoiceTranscriptions = [
  'Voye 500 goud bay Ronald',
  'Mande Sarah 1250 gourdes',
  'Paie 2000 pou lekòl mizik la',
  'Vireman de 300 pou Jean',
]

// ------------------------------------- aiService.getSupportResponse

export type SupportReply = { keywords: string[]; answer: string }

export const mockSupportReplies: SupportReply[] = [
  {
    keywords: ['kle', 'key', 'tag', '@'],
    answer:
      'Kle ou yo se fason lòt moun jwenn ou : **imèl**, **telefòn**, **tag @** oswa yon **kle alèatwa**. Ou ka ajoute jiska yon kle pou chak tip nan seksyon « Mes kle yo ».',
  },
  {
    keywords: ['voye', 'transfer', 'renmen voye'],
    answer:
      'Pou voye lajan : klike **Voye**, chwazi kontak la oswa antre tag @ li, mete montan an, epi konfime ak PIN ou. Ou ka tou ekri « Voye 500 goud bay Ronald » nan zòn mesaj la.',
  },
  {
    keywords: ['qr', 'kòd', 'scan', 'kode'],
    answer:
      'Klike **Li QR** pou scanne yon kòd peman piYès. Ou ka tou **Kole lyen** yon URL piyes.ht si ou genyen l nanClipboard.',
  },
  {
    keywords: ['voix', 'vwa', 'mikro', 'pale'],
    answer:
      'Bouton **Vwa a** koute sa ou di e transfòme l nan yon tranzaksyon. Egzanp : « Mande Sarah 1250 gourdes ». Anrejistre, epi konfime fraz la.',
  },
  {
    keywords: ['depo', 'depozit', 'moncash', 'bank'],
    answer:
      '**Depo** ka vini sot nan kont MonCash oswa bank ou. Lajan an rive an kèk segond, san frè.',
  },
  {
    keywords: ['sekirite', 'pin', 'kod'],
    answer:
      'Chak tranzaksyon pwoteje ak **PIN 4 chif** ou. Chanje l nan Paramèt → Sekirite. Pa janm pataje PIN ou ak pesòn.',
  },
]

export const mockSupportFallback =
  'M pa fin konprann kesyon an. Eseye mande m sou **kle yo**, **voye lajan**, **QR**, **vwa**, **depo** oswa **sekirite**.'
