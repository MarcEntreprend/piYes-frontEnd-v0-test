// Mock data for the in-app notifications feed.
// Source de vérité : ce fichier — les écrans n'ont pas de valeurs codées en dur.
import type { AppNotification, NotificationPrefs } from './types'

export const mockNotifications: AppNotification[] = [
  {
    id: 'nt_001',
    type: 'money-in',
    title: 'Ou resevwa 5 000 HTG',
    body: 'Woodline Pierre voye lajan pou ou.',
    amount: '+5 000 HTG',
    isRead: false,
    route: 'activity',
    timestamp: '2026-08-13T12:00:00',
  },
  {
    id: 'nt_002',
    type: 'security',
    title: 'Nouvo koneksyon',
    body: 'Yon nouvo aparèy konekte sou kont ou (Samsung A15).',
    isRead: false,
    route: 'security',
    targetId: 'security-sessions',
    timestamp: '2026-08-13T10:00:00',
  },
  {
    id: 'nt_003',
    type: 'money-out',
    title: 'Depo an atant',
    body: 'Retrè 7 500 HTG ap trete sou Unibank.',
    amount: '-7 500 HTG',
    isRead: false,
    route: 'activity',
    timestamp: '2026-08-13T07:00:00',
  },
  {
    id: 'nt_004',
    type: 'reminder',
    title: 'Rapèl : Lwaye mwa septanm',
    body: 'Peman an fèt demen — 2 500 HTG pou @kervens.',
    isRead: true,
    route: 'scheduled-payments',
    timestamp: '2026-08-12T18:00:00',
  },
  {
    id: 'nt_005',
    type: 'info',
    title: 'Byenvini sou piYès',
    body: 'Konplete verifikasyon ou pou ogmante limit ou yo.',
    isRead: true,
    route: 'identity-verification',
    timestamp: '2026-08-12T09:00:00',
  },
  {
    id: 'nt_006',
    type: 'promo',
    title: 'Saviez-vous ?',
    body: 'Depi gen kesyon, ou met pale ak nou 24/7.',
    isRead: false,
    route: 'support',
    timestamp: '2026-08-11T08:00:00',
  },
]

// Préférences de notifications par défaut.
export const mockNotificationPrefs: NotificationPrefs = {
  push: true,
  email: false,
  sms: true,
  security: true,
  promotions: true,
}
