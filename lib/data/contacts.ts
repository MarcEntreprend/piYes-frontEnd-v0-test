import type { Contact } from '@/lib/types'
import { mockContacts } from '@/data'

// Mutable contacts store — survives screen navigation within the session.
// Favoris persistés en localStorage (v0 piyes_show_balance pattern).
const FAV_KEY = 'piyes-fav-contacts'

function loadFavorites(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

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

// Applique les favoris persistés.
const savedFavs = typeof window !== 'undefined' ? loadFavorites() : new Set<string>()
if (savedFavs.size > 0) {
  for (const c of contacts) c.favorite = savedFavs.has(c.id)
}

export function persistFavorites() {
  try {
    localStorage.setItem(
      FAV_KEY,
      JSON.stringify(contacts.filter((c) => c.favorite).map((c) => c.id)),
    )
  } catch {
    /* noop */
  }
}

export function toggleFavorite(id: string): boolean {
  const c = contacts.find((x) => x.id === id)
  if (!c) return false
  c.favorite = !c.favorite
  persistFavorites()
  return c.favorite
}

export function addContact(c: Contact) {
  contacts.unshift(c)
}

export function updateContact(id: string, patch: Partial<Contact>) {
  const c = contacts.find((x) => x.id === id)
  if (c) Object.assign(c, patch)
}

export function removeContact(id: string) {
  const i = contacts.findIndex((x) => x.id === id)
  if (i >= 0) contacts.splice(i, 1)
}
