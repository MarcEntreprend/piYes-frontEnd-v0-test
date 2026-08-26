import type { Contact } from '@/lib/types'
import { mockContacts } from '@/data'

// Mutable contacts store — survives screen navigation within the session.
// Favoris + contacts manuels persistés en localStorage.
const FAV_KEY = 'piyes-fav-contacts'
const MANUAL_KEY = 'piyes-manual-contacts'

function loadFavorites(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

function loadManualContacts(): Contact[] {
  try {
    return JSON.parse(localStorage.getItem(MANUAL_KEY) ?? '[]') as Contact[]
  } catch {
    return []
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

// Restaure favoris persistés + contacts manuels créés précédemment.
if (typeof window !== 'undefined') {
  const savedFavs = loadFavorites()
  if (savedFavs.size > 0) {
    for (const c of contacts) c.favorite = savedFavs.has(c.id)
  }
  const manual = loadManualContacts()
  for (const c of manual) contacts.unshift(c)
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

export function persistManualContacts() {
  try {
    localStorage.setItem(
      MANUAL_KEY,
      JSON.stringify(contacts.filter((c) => c.id.startsWith('man_'))),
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
  if (c.id.startsWith('man_')) persistManualContacts()
}

export function updateContact(id: string, patch: Partial<Contact>) {
  const c = contacts.find((x) => x.id === id)
  if (c) Object.assign(c, patch)
}

export function removeContact(id: string) {
  const i = contacts.findIndex((x) => x.id === id)
  if (i >= 0) contacts.splice(i, 1)
  // Nettoie aussi la persistance.
  try {
    const manual = loadManualContacts().filter((c) => c.id !== id)
    localStorage.setItem(MANUAL_KEY, JSON.stringify(manual))
  } catch {
    /* noop */
  }
}
