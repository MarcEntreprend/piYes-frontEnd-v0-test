// Configuration globale de l'appli piYès.
// Source de vérité : ce fichier — aucune valeur d'affichage n'est codée en dur
// dans les écrans. Les montants sont en gourdes HTG.
import type { AppConfig } from './types'

export const mockAppConfig: AppConfig = {
  appName: 'piYès',
  version: '1.0.0',
  defaultLanguage: 'Kreyòl',
  statusBarTime: '9:41',
  todayISO: '2026-08-13T12:00:00',
  defaultLoginPassword: 'motdepasse',
  mockOtpCode: '123456',
  quickAmounts: [500, 1000, 2500, 5000],
  fallbackContactName: 'Kont piYès',
  fallbackContactInitials: 'PY',
  connectedDevices: 2,
  connectedDevicesList: [
    { id: 'dev_001', name: 'Samsung A54 - Naika', location: 'Pòtoprens, HT', lastActive: 'Kounye a', current: true },
    { id: 'dev_002', name: 'iPhone 12 - Travay', location: 'Petyonvil, HT', lastActive: '2 jou de sa', current: false },
  ],
  welcomePreview: {
    balance: 48250,
    receive: 5000,
    send: 3200,
    badge: 5000,
  },
  securityDefaults: {
    faceId: true,
    fingerprint: false,
    confirmSend: true,
  },
  onboardingSlides: [
    {
      key: 'bank',
      icon: 'bank',
      title: 'Bank ou nan pòch ou',
      subtitle: 'Kont piYès ou',
      description:
        'Louvri yon kont an kèk minit, san papye. Balans ou, istwa ou, tout nan yon sèl kote.',
    },
    {
      key: 'stats',
      icon: 'stats',
      title: 'Kite lajan an klè',
      subtitle: 'Analiz otomatik',
      description:
        'Ou wè kote lajan ou ale chak mwa - graf senp, rapò fasil pou li.',
    },
    {
      key: 'speed',
      icon: 'speed',
      title: 'Vit kou zeklè',
      subtitle: 'Voye / resevwa',
      description:
        'Yon tag @ oswa yon QR kod sufí. Lajan an vwayaje an segonn, 24/7.',
    },
    {
      key: 'security',
      icon: 'security',
      title: 'Sekirite solid',
      subtitle: 'PIN + OTP',
      description:
        'Chak tranzaksyon pwoteje ak PIN ak verifikasyon. Ou kontwole tout bagay.',
    },
  ],
  supportChannels: [
    { key: 'chat', label: 'Chat avèk nou', sub: 'Repons an mwens pase 5 minit' },
    { key: 'call', label: 'Rele nou', sub: '+509 2810-0000, lendi samdi' },
    { key: 'email', label: 'Imèl', sub: 'sipò@piyes.ht' },
  ],
  supportAvailability: 'Ekip la disponib chak jou 8h - 20h (HA)',
  apiHealth: {
    status: 'ok',
    version: 'v1.4.2',
    uptime: '99.98%',
  },
  debugIdMap: {
    usr_001: 'Naïka Jean-Baptiste (@naika)',
    acct_001: 'MonCash prefunded - kont 1002',
    acct_002: 'Unibank - kont ekstèn 4021',
    sch_001: 'Peman pwograme « Lwaye mwa septanm »',
    tx_001: 'Transfè ledger #A17F - COMPLETED',
  },
  feeRules: {
    transferPercent: 0,
    transferFixed: 0,
    interbankOutPercent: 0.5,
    internationalPercent: 1,
    withdrawFee: 25,
  },
  mockFailureRates: {
    transfer: 0.08, // ~8 % des envois échouent (chemin d'erreur testable)
    interbank: 0.07,
    international: 0.08,
    recharge: 0.06,
  },
}
