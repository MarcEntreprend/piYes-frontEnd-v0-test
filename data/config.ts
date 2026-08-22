// Configuration globale de l'appli piYÃ¨s.
// Source de vÃ©ritÃ© : ce fichier â€” aucune valeur d'affichage n'est codÃ©e en dur
// dans les Ã©crans. Les montants sont en gourdes HTG.
import type { AppConfig } from './types'

export const mockAppConfig: AppConfig = {
  appName: 'piYÃ¨s',
  version: '1.0.0',
  defaultLanguage: 'KreyÃ²l',
  statusBarTime: '9:41',
  todayISO: '2026-08-13T12:00:00',
  defaultLoginPassword: 'motdepasse',
  quickAmounts: [500, 1000, 2500, 5000],
  fallbackContactName: 'Kont piYÃ¨s',
  fallbackContactInitials: 'PY',
  connectedDevices: 2,
  connectedDevicesList: [
    { id: 'dev_001', name: 'Samsung A54 — Naika', location: 'Pòtoprens, HT', lastActive: 'Kounye a', current: true },
    { id: 'dev_002', name: 'iPhone 12 — Travay', location: 'Petyonvil, HT', lastActive: '2 jou de sa', current: false },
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
      title: 'Bank ou nan pÃ²ch ou',
      subtitle: 'Kont piYÃ¨s ou',
      description:
        'Louvri yon kont an kÃ¨k minit, san papye. Balans ou, istwa ou, tout nan yon sÃ¨l kote.',
    },
    {
      key: 'stats',
      icon: 'stats',
      title: 'Kite lajan an klÃ¨',
      subtitle: 'Analiz otomatik',
      description:
        'Ou wÃ¨ kote lajan ou ale chak mwa â€” graf senp, rapÃ² fasil pou li.',
    },
    {
      key: 'speed',
      icon: 'speed',
      title: 'Vit kou zeklÃ¨',
      subtitle: 'Voye / resevwa',
      description:
        'Yon tag @ oswa yon QR kod sufÃ­. Lajan an vwayaje an segonn, 24/7.',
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
    { key: 'chat', label: 'Chat avÃ¨k nou', sub: 'Repons an mwens pase 5 minit' },
    { key: 'call', label: 'Rele nou', sub: '+509 2810-0000 Â· lunâ€“sam' },
    { key: 'email', label: 'ImÃ¨l', sub: 'sipÃ²@piyes.ht' },
  ],
  supportAvailability: 'Ekip la disponib chak jou 8h â€“ 20h (HA)',
  apiHealth: {
    status: 'ok',
    version: 'v1.4.2',
    uptime: '99.98%',
  },
  debugIdMap: {
    usr_001: 'NaÃ¯ka Jean-Baptiste (@naika)',
    acct_001: 'MonCash prefunded â€” kont 1002',
    acct_002: 'Unibank â€” kont ekstÃ¨n 4021',
    sch_001: 'Peman pwograme Â« Lwaye mwa septanm Â»',
    tx_001: 'TransfÃ¨ ledger #A17F â€” COMPLETED',
  },
  feeRules: {
    transferPercent: 0, // zÃ©ro frais P2P (marketing piYÃ¨s)
    transferFixed: 0,
    interbankOutPercent: 0.5,
    internationalPercent: 1,
    withdrawFee: 25,
  },
}
