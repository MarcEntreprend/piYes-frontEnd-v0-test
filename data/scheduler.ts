// Mock data for the Scheduler domain (openapi.yaml tag: Scheduler).
// Base path: `/api/v1/scheduler/*`
import type { ScheduledPayment, SchedulePayment } from './types'

// ---------------------------------------------------- /scheduler (GET)

export const mockScheduledPayments: ScheduledPayment[] = [
  {
    id: 'sch_001',
    title: 'Lwaye mwa septanm',
    amount: 250000, // 2 500 HTG en centimes
    counterparty: '@kervens',
    dueDate: '2026-09-01T08:00:00.000Z',
    type: 'outgoing',
    frequency: 'monthly',
    status: 'PENDING',
    token: 'tok_lwaye_01',
    reminders: { daysBefore: [3, 1], channel: 'push' },
    createdAt: '2026-08-05T10:00:00.000Z',
  },
  {
    id: 'sch_002',
    title: 'Faktirè elektrisite',
    amount: 180000, // 1 800 HTG en centimes
    counterparty: '@edh',
    dueDate: '2026-08-20T12:00:00.000Z',
    type: 'outgoing',
    frequency: 'monthly',
    status: 'PENDING',
    token: 'tok_edh_02',
    reminders: { daysBefore: [2], channel: 'sms' },
    createdAt: '2026-08-02T09:30:00.000Z',
  },
  {
    id: 'sch_003',
    title: 'Kado anivèsè Manman',
    amount: 500000, // 5 000 HTG en centimes
    counterparty: '@mariette',
    dueDate: '2026-09-15T09:00:00.000Z',
    type: 'outgoing',
    frequency: 'once',
    status: 'CONFIRMED',
    token: 'tok_kado_03',
    reminders: { daysBefore: [5], channel: 'push' },
    createdAt: '2026-08-10T15:00:00.000Z',
  },
]

// ------------------------------------------------ /scheduler/create (POST)

export const mockCreateScheduledPayment: SchedulePayment = {
  amount: 250000,
  counterparty: '@kervens',
  dueDate: '2026-09-01T08:00:00.000Z',
  title: 'Lwaye mwa septanm',
  type: 'outgoing',
  frequency: 'monthly',
}

export const mockScheduledPaymentCreated = {
  message: 'Peman an planifye.',
  payment: mockScheduledPayments[0],
}

// ------------------------------------------------ /scheduler/confirm (POST)

export const mockScheduledPaymentConfirmed = {
  message: 'Peman an konfime.',
  payment: { ...mockScheduledPayments[2], status: 'CONFIRMED' as const },
}

// --------------------------------- /scheduler/{id}/regenerate-qr (POST)

export const mockScheduledQrRegenerated = {
  message: 'QR la rejenerè.',
  qrData:
    '{"id":"sch_003","name":"Kado anivèsè Manman","tag":"@mariette","amount":500000,"expiry":"2026-09-15T09:00:00.000Z"}',
}

// -------------------------------------- /scheduler/{id}/reminders (PATCH)

export const mockScheduledRemindersUpdated = {
  message: 'Rapèl yo mete ajou.',
  payment: { ...mockScheduledPayments[0], reminders: { daysBefore: [5, 2, 1], channel: 'push' } },
}

// ------------------------------------------------ /scheduler/{id} (DELETE)

export const mockScheduledPaymentDeleted = {
  message: 'Peman an efase.',
}

// -------------------------------------- /scheduler/by-token/{token} (GET)

export const mockScheduledByToken = mockScheduledPayments[0]

// --------------------------------- /scheduler/active-between (GET)

export const mockScheduledActiveBetween = mockScheduledPayments

// ------------------------------------ /scheduler/trigger-reminders (POST)

export const mockRemindersTriggered = {
  message: 'Rapèl yo voye.',
  sent: 2,
}
