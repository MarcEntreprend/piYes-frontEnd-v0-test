// Mock data for the in-app notifications feed.
// Source de vérité : ce fichier — les écrans n'ont pas de valeurs codées en dur.
import type { AppNotification, NotificationPrefs } from './types'

export const mockNotifications: AppNotification[] = [
  {
    id: 'nt_001',
    icon: 'money-in',
    title: 'Ou resevwa 5 000 HTG',
    body: 'Woodline Pierre voye lajan pou ou.',
    timeLabel: 'Kounye a',
    unread: true,
  },
  {
    id: 'nt_002',
    icon: 'security',
    title: 'Nouvo koneksyon',
    body: 'Yon nouvo aparèy konekte sou kont ou (Samsung A15).',
    timeLabel: 'Il y a 2 h',
    unread: true,
  },
  {
    id: 'nt_003',
    icon: 'money-out',
    title: 'Depo an atant',
    body: 'Retrè 7 500 HTG ap trete sou Unibank.',
    timeLabel: 'Il y a 5 h',
    unread: false,
  },
  {
    id: 'nt_004',
    icon: 'info',
    title: 'Byenvini sou piYès',
    body: 'Konplete verifikasyon ou pou ogmante limit ou yo.',
    timeLabel: 'Yè',
    unread: false,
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
