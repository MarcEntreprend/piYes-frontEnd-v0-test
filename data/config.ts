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
  quickAmounts: [500, 1000, 2500, 5000],
  fallbackContactName: 'Kont piYès',
  fallbackContactInitials: 'PY',
  connectedDevices: 2,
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
}
