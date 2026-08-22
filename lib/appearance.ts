// Apparence persistée : thème + taille de police (data-* sur <html>).
// Portage v0 ThemeSelector / font-size settings.

export type ThemeId = 'default' | 'dark' | 'blue-ash'
export type FontSizeId = 'sm' | 'default' | 'lg' | 'xl'

export const THEMES: { id: ThemeId; label: string; swatch: string }[] = [
  { id: 'default', label: 'Blè piYès', swatch: '#3B63D8' },
  { id: 'dark', label: 'Mode nuit', swatch: '#1E2430' },
  { id: 'blue-ash', label: 'Blè sann', swatch: '#64748B' },
]

export const FONT_SIZES: { id: FontSizeId; label: string }[] = [
  { id: 'sm', label: 'Piti' },
  { id: 'default', label: 'Nòmal' },
  { id: 'lg', label: 'Gwo' },
  { id: 'xl', label: 'Trè gwo' },
]

const THEME_KEY = 'piyes-theme'
const FONT_KEY = 'piyes-font-size'

export function getTheme(): ThemeId {
  return (localStorage.getItem(THEME_KEY) as ThemeId) ?? 'default'
}

export function applyTheme(id: ThemeId) {
  const root = document.documentElement
  if (id === 'default') delete root.dataset.theme
  else root.dataset.theme = id
  root.classList.toggle('dark', id === 'dark')
  localStorage.setItem(THEME_KEY, id)
}

export function getFontSize(): FontSizeId {
  return (localStorage.getItem(FONT_KEY) as FontSizeId) ?? 'default'
}

export function applyFontSize(id: FontSizeId) {
  const root = document.documentElement
  if (id === 'default') delete root.dataset.fontSize
  else root.dataset.fontSize = id
  localStorage.setItem(FONT_KEY, id)
}

/** Ré-applique les préférences au démarrage (avant tout rendu écran). */
export function initAppearance() {
  applyTheme(getTheme())
  applyFontSize(getFontSize())
}
