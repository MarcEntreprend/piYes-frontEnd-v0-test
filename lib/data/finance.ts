import { appConfig } from '@/lib/data/config'
import { contacts } from '@/lib/data/contacts'
import { currentUser } from '@/lib/data/user'
import { mockUserSearch } from '@/data'
import type { Contact } from '@/lib/types'

export type FeeKind = 'transfer' | 'interbank-out' | 'international' | 'withdraw'

export type FeeBreakdown = {
  fee: number // HTG
  net: number // HTG reçus / débités au total selon le sens
}

/** Règles de frais issues de /data (config.feeRules). */
export function calculateFees(kind: FeeKind, amountHTG: number): FeeBreakdown {
  const rules = appConfig.feeRules
  switch (kind) {
    case 'transfer':
      return { fee: rules.transferFixed, net: amountHTG }
    case 'interbank-out': {
      const fee = Math.round((amountHTG * rules.interbankOutPercent) / 100)
      return { fee, net: amountHTG }
    }
    case 'international': {
      const fee = Math.round((amountHTG * rules.internationalPercent) / 100)
      return { fee, net: amountHTG - fee }
    }
    case 'withdraw':
      return { fee: rules.withdrawFee, net: amountHTG }
  }
}

export type RecipientResolution =
  | { status: 'checking' }
  | { status: 'ok'; contact: Contact }
  | { status: 'not_found'; key: string }
  | { status: 'self' }

const norm = (s: string) => s.toLowerCase().replace(/[\s@+.]/g, '')

/**
 * Résolution d'un destinataire par tag / nom / téléphone —
 * équivalent local du resolveRecipient v0 (API /user/search + /contacts/suggestions).
 */
export async function resolveRecipient(key: string): Promise<RecipientResolution> {
  await new Promise((r) => setTimeout(r, 600))
  const k = norm(key)
  if (!k) return { status: 'not_found', key }

  const isSelf =
    norm(currentUser.tag) === k ||
    norm(currentUser.phone) === k ||
    norm(currentUser.email) === k
  if (isSelf) return { status: 'self' }

  const found =
    contacts.find(
      (c) =>
        norm(c.tag) === k ||
        norm(c.name).includes(k) ||
        norm(c.phone).includes(k),
    ) ??
    (() => {
      const u = mockUserSearch.find(
        (u) => norm(u.tag) === k || norm(u.name).includes(k) || norm(u.phone ?? '').includes(k),
      )
      if (!u) return undefined
      return {
        id: u.id,
        name: u.name,
        tag: u.tag,
        phone: u.phone ?? '',
        initials: u.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
        avatarColor: 'chart-4',
        favorite: false,
      } satisfies Contact
    })()

  if (!found) return { status: 'not_found', key }
  return { status: 'ok', contact: found }
}
