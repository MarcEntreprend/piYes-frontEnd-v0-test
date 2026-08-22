import type { Contact } from '@/lib/types'
import { mockContacts } from '@/data'

// Contacts (other piYès users) — sourced exclusively from /data (contacts domain).
export const contacts: Contact[] = mockContacts.map((c) => ({
  id: c.id,
  name: c.name,
  tag: c.tag,
  phone: c.phone ?? '',
  avatarUrl: c.avatarUrl,
  initials: c.initials ?? c.name.slice(0, 2).toUpperCase(),
  avatarColor: c.avatarColor ?? 'primary',
  favorite: c.favorite ?? false,
  lastSentHTG: c.lastSentHTG,
}))
