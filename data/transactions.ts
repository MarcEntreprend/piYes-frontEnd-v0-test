// Mock data for the Transactions domain (openapi.yaml tag: Transactions).
// Base path: `/api/v1/transactions/*`
// NOTE: montants en CENTIMES de gourde HTG (entiers positifs) pour les requêtes.
import type {
  Transaction,
  Receipt,
  TransferRequest,
  RechargeRequest,
  DepositWithdrawRequest,
  RequestPayment,
  SchedulePayment,
  InterBankTransfer,
  GenerateQrResponse,
  QrPayload,
  MoncashConfirmRequest,
} from './types'

// ------------------------------------------------- /transactions (GET)

export const mockTransactions: Transaction[] = [
  {
    id: 'tx_001',
    type: 'TRANSFER',
    amount: 500000, // 5 000 HTG
    description: 'Mèsi anpil frè!',
    date: '2026-08-13T09:24:00.000Z',
    role: 'RECEIVER',
    counterpartyName: 'Woodline Pierre',
    userId: 'usr_002',
    status: 'COMPLETED',
    reference: 'PY-8842-AK21',
    title: 'Woodline Pierre',
    subtitle: 'Ou resevwa lajan',
    method: 'piyes',
    counterpartyTag: '@woodline',
  },
  {
    id: 'tx_002',
    type: 'CARD_PAYMENT',
    amount: 125000, // 1 250 HTG
    description: 'Peman pa QR',
    date: '2026-08-12T18:02:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Épicerie Ti Machann',
    status: 'COMPLETED',
    reference: 'PY-7710-QR08',
    title: 'Épicerie Ti Machann',
    subtitle: 'Peman pa QR',
    method: 'qr',
  },
  {
    id: 'tx_003',
    type: 'DEPOSIT',
    amount: 1000000, // 10 000 HTG
    description: 'Recharge kont ou',
    date: '2026-08-12T11:40:00.000Z',
    role: 'RECEIVER',
    counterpartyName: 'MonCash (Digicel)',
    accountId: 'acct_001',
    status: 'COMPLETED',
    moncashTransactionId: 'mc_88213',
    moncashReference: 'MC-6621-55',
    reference: 'PY-6621-MC55',
    title: 'Depo MonCash',
    subtitle: 'Recharge kont ou',
    method: 'moncash',
  },
  {
    id: 'tx_004',
    type: 'TRANSFER',
    amount: 320000, // 3 200 HTG
    description: 'Pou lekòl la',
    date: '2026-08-11T15:18:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Rose-Berline Casimir',
    userId: 'usr_003',
    status: 'COMPLETED',
    reference: 'PY-5540-SN12',
    title: 'Rose-Berline Casimir',
    subtitle: 'Voye lajan',
    method: 'piyes',
    counterpartyTag: '@roseb',
  },
  {
    id: 'tx_005',
    type: 'WITHDRAW',
    amount: 750000, // 7 500 HTG
    description: 'Retrè Unibank',
    date: '2026-08-11T08:05:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Unibank',
    accountId: 'acct_002',
    status: 'PENDING',
    reference: 'PY-4432-WD90',
    title: 'Retrè Unibank',
    subtitle: 'N ap trete...',
    method: 'bank',
  },
  {
    id: 'tx_006',
    type: 'RECHARGE',
    amount: 85000, // 850 HTG
    description: 'Achte minit',
    date: '2026-08-10T20:47:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Digicel — Rechaj',
    status: 'COMPLETED',
    reference: 'PY-3390-PM33',
    title: 'Digicel — Rechaj',
    subtitle: 'Achte minit',
    method: 'moncash',
  },
  {
    id: 'tx_007',
    type: 'INTERNATIONAL',
    amount: 1500000, // 15 000 HTG
    description: 'Depi Miami, USA',
    date: '2026-08-09T13:30:00.000Z',
    role: 'RECEIVER',
    counterpartyName: 'Transfè entènasyonal',
    status: 'COMPLETED',
    reference: 'PY-2201-IN77',
    title: 'Transfè entènasyonal',
    subtitle: 'Depi Miami, USA',
    method: 'bank',
  },
  {
    id: 'tx_008',
    type: 'TRANSFER',
    amount: 200000, // 2 000 HTG
    description: 'Voye lajan',
    date: '2026-08-08T10:12:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Jonas Alcindor',
    userId: 'usr_004',
    status: 'FAILED',
    reference: 'PY-1180-SN04',
    title: 'Jonas Alcindor',
    subtitle: 'Voye lajan',
    method: 'piyes',
    counterpartyTag: '@jonas',
  },
  {
    id: 'tx_009',
    type: 'INTERBANK_OUT',
    amount: 600000, // 6 000 HTG
    description: 'Vwayaj Papa',
    date: '2026-08-07T16:40:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Sogebank',
    accountId: 'acct_003',
    status: 'COMPLETED',
    reference: 'PY-1011-IB33',
    title: 'Vwayaj Papa',
    subtitle: 'Transfè Sogebank',
    method: 'bank',
  },
  {
    id: 'tx_010',
    type: 'SCHEDULED',
    amount: 250000, // 2 500 HTG
    description: 'Lwaye mwa yo',
    date: '2026-08-06T08:00:00.000Z',
    role: 'PAYER',
    counterpartyName: 'Kervens Louis',
    status: 'COMPLETED',
    reference: 'PY-0990-SC77',
    title: 'Lwaye mwa yo',
    subtitle: 'Peman pwograme',
    method: 'piyes',
  },
]

// ------------------------------------- /transactions/transfer (POST)

export const mockTransferRequest: TransferRequest = {
  amount: 250000, // 2 500 HTG
  contactId: 'ct_003',
  description: 'Pou lekòl la',
  pin: '1234',
}

// ------------------------------------- /transactions/recharge (POST)

export const mockRechargeRequest: RechargeRequest = {
  phoneNumber: '+509 3 88 44 21',
  amount: 85000, // 850 HTG
  operatorId: 'op_digicel',
  accountId: 'acct_001',
  pin: '1234',
}

// ------------------------------------- /transactions/deposit (POST)

export const mockDepositRequest: DepositWithdrawRequest = {
  amount: 500000, // 5 000 HTG
  accountId: 'acct_001',
  pin: '1234',
}

// ------------------------------------- /transactions/withdraw (POST)

export const mockWithdrawRequest: DepositWithdrawRequest = {
  amount: 750000, // 7 500 HTG
  accountId: 'acct_002',
  pin: '1234',
}

// ------------------------------------- /transactions/request (POST)

export const mockRequestPayment: RequestPayment = {
  amount: 150000, // 1 500 HTG
  payer: '@woodline',
  description: 'Demi lwaye',
  key: '@naika',
}

// ------------------------------------ /transactions/schedule (POST)

export const mockSchedulePayment: SchedulePayment = {
  amount: 250000, // 2 500 HTG
  counterparty: '@kervens',
  dueDate: '2026-09-01T08:00:00.000Z',
  title: 'Lwaye mwa septanm',
  type: 'outgoing',
  frequency: 'monthly',
}

// ------------------------------------- /transactions/scan (POST)

export const mockScanQrContent =
  '{"id":"mer_001","name":"Épicerie Ti Machann","tag":"@timachann"}'

export const mockScannedPayment = {
  message: 'Peman an fèt.',
  transaction: mockTransactions[1],
}

// ------------------------------ /transactions/inter-bank-transfer (POST)

export const mockInterBankTransfer: InterBankTransfer = {
  sourceId: 'acct_001',
  destId: 'acct_002',
  amount: 600000, // 6 000 HTG
  note: 'Vwayaj Papa',
  pin: '1234',
}

// -------------------------------- /transactions/generate-qr (POST)

export const mockGenerateQrPayload: QrPayload = {
  id: 'usr_001',
  name: 'Naïka Jean-Baptiste',
  tag: '@naika',
  amount: 250000, // centimes → 2 500 HTG
  expiry: '2026-08-13T09:30:00.000Z',
}

export const mockGenerateQrResponse: GenerateQrResponse = {
  qrData: JSON.stringify(mockGenerateQrPayload),
}

// ---------------------------------- /transactions/scan-qr (POST)

export const mockScanQrRequest = {
  qrData: JSON.stringify(mockGenerateQrPayload),
  pin: '1234',
  amount: 250000,
}

// ---------------------------- /transactions/moncash/confirm (POST)

export const mockMoncashConfirmRequest: MoncashConfirmRequest = {
  transactionId: 'mc_88213',
}

export const mockMoncashConfirmed: Transaction = {
  ...mockTransactions[2],
  status: 'COMPLETED',
}

// ------------------------ /transactions/moncash/order-payment (POST)

export const mockMoncashOrderPayment = {
  orderId: 'ord_mc_9981',
  status: 'SUCCESSFUL',
  amount: 1000000, // centimes
  currency: 'HTG',
  payment_reference: 'MC-6621-55',
}

// ----------------------- /transactions/moncash/transfer-status (POST)

export const mockMoncashTransferStatus = {
  reference: 'MC-6621-55',
  status: 'SUCCESSFUL',
  requestedAmount: 1000000, // centimes
  deliveredAmount: 1000000,
  currency: 'HTG',
}

// --------------------- /transactions/moncash/prefunded-balance (GET)

export const mockPrefundedBalance = {
  balance: 25000000, // 250 000 HTG en centimes
  currency: 'HTG',
}

// ----------------------------- /transactions/international (POST)

export const mockInternationalTransfer = {
  recipientName: 'Jean Pierre',
  country: 'US',
  method: 'swift',
  amountHTG: 1500000,
  currency: 'USD',
}

export const mockInternationalInitiated = {
  message: 'Vireman entènasyonal la kòmanse.',
  transaction: mockTransactions[6],
}

// ------------------------------ /transactions/receipts/{id} (GET)

export const mockReceipt: Receipt = {
  id: 'tx_001',
  type: 'TRANSFER',
  amount: 500000, // 5 000 HTG
  description: 'Mèsi anpil frè!',
  date: '2026-08-13T09:24:00.000Z',
  role: 'RECEIVER',
  counterpartyName: 'Woodline Pierre',
}

// --------------------------------- /transactions/reports (GET)

export const mockTransactionReport = {
  summary: {
    totalInHTG: 1150000, // 11 500 HTG
    totalOutHTG: 7450000, // 74 500 HTG
    count: mockTransactions.length,
    pending: mockTransactions.filter((t) => t.status === 'PENDING').length,
    failed: mockTransactions.filter((t) => t.status === 'FAILED').length,
  },
  byType: {
    TRANSFER: 3,
    DEPOSIT: 1,
    WITHDRAW: 1,
    RECHARGE: 1,
    CARD_PAYMENT: 1,
    INTERNATIONAL: 1,
    INTERBANK_OUT: 1,
    SCHEDULED: 1,
    REQUEST: 0,
  },
  byMonth: {
    '2026-08': mockTransactions.length,
  },
}

// ------------------------------ /transactions/resolve/{key} (GET)

export const mockResolvedKey = {
  key: '@naika',
  type: 'TAG',
  user: {
    id: 'usr_001',
    name: 'Naïka Jean-Baptiste',
    tag: '@naika',
    avatarUrl: '/placeholder-user.jpg',
  },
}

// ---------------------------------- historique étendu (pagination, rapports)
// Généré de façon déterministe autour de appConfig.todayISO — même rendu à
// chaque chargement (aucun Math.random() au runtime).

const GEN_NAMES = [
  'Woodline Pierre',
  'Kervens Delice',
  'Rose-Berline Casimir',
  'Jonas Alcindor',
  'Mariette Joseph',
  'Épicerie Ti Machann',
  'EDH — Faktirè',
  'Jean-Robert Thomas',
  'Fany Louis',
  'Barbershop Kreyol',
  'MonCash (Digicel)',
  'Unibank',
]

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const genTypes: Array<{
  type: Transaction['type']
  role: Transaction['role']
  method: NonNullable<Transaction['method']>
  min: number // centimes
  max: number
}> = [
  { type: 'TRANSFER', role: 'PAYER', method: 'piyes', min: 15000, max: 800000 },
  { type: 'TRANSFER', role: 'RECEIVER', method: 'piyes', min: 20000, max: 900000 },
  { type: 'DEPOSIT', role: 'RECEIVER', method: 'moncash', min: 50000, max: 1200000 },
  { type: 'WITHDRAW', role: 'PAYER', method: 'bank', min: 100000, max: 600000 },
  { type: 'RECHARGE', role: 'PAYER', method: 'piyes', min: 5000, max: 60000 },
  { type: 'CARD_PAYMENT', role: 'PAYER', method: 'qr', min: 12000, max: 300000 },
  { type: 'INTERNATIONAL', role: 'RECEIVER', method: 'bank', min: 200000, max: 2500000 },
  { type: 'INTERBANK_OUT', role: 'PAYER', method: 'bank', min: 100000, max: 900000 },
]

export const mockGeneratedTransactions: Transaction[] = (() => {
  const rand = mulberry32(20260813)
  const out: Transaction[] = []
  const today = new Date('2026-08-13T12:00:00.000Z')
  for (let i = 0; i < 72; i++) {
    const spec = genTypes[Math.floor(rand() * genTypes.length)]
    const amount = Math.round((spec.min + rand() * (spec.max - spec.min)) / 500) * 500
    const daysAgo = Math.floor((i / 72) * 90 + rand() * 2)
    const hour = 6 + Math.floor(rand() * 18)
    const minute = Math.floor(rand() * 60)
    const d = new Date(today)
    d.setDate(d.getDate() - daysAgo)
    d.setHours(hour, minute, 0, 0)
    const name = GEN_NAMES[Math.floor(rand() * GEN_NAMES.length)]
    const refNum = String(1000 + Math.floor(rand() * 9000))
    const statusRoll = rand()
    out.push({
      id: `txg_${String(i + 1).padStart(3, '0')}`,
      type: spec.type,
      amount,
      description: `${spec.type === 'INTERNATIONAL' ? 'Vireman aletranje' : 'Tranzaksyon'} ${name}`,
      date: d.toISOString(),
      role: spec.role,
      counterpartyName: name,
      status: statusRoll < 0.94 ? 'COMPLETED' : statusRoll < 0.98 ? 'PENDING' : 'FAILED',
      reference: `PY-${refNum}-${spec.type.slice(0, 2)}${Math.floor(rand() * 90 + 10)}`,
      title: name,
      subtitle:
        spec.role === 'RECEIVER'
          ? spec.type === 'INTERNATIONAL'
            ? 'Ou resevwa yon vireman entènasyonal'
            : 'Ou resevwa lajan'
          : spec.type === 'WITHDRAW'
            ? 'Retrè kach'
            : 'Ou voye lajan',
      method: spec.method,
      counterpartyTag: name.startsWith('@') || name.includes('(') ? undefined : `@${name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '')}`,
    })
  }
  return out.sort((a, b) => +new Date(b.date) - +new Date(a.date))
})()
