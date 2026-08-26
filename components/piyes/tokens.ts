// components\piyes\tokens.ts

// Maps a token key stored in data to concrete Tailwind classes.
// Kept explicit so Tailwind's compiler can see every class.

export const avatarBg: Record<string, string> = {
  primary: 'bg-primary text-primary-foreground',
  accent: 'bg-accent text-accent-foreground',
  'chart-1': 'bg-[var(--chart-1)] text-white',
  'chart-2': 'bg-[var(--chart-2)] text-white',
  'chart-3': 'bg-[var(--chart-3)] text-white',
  'chart-4': 'bg-[var(--chart-4)] text-white',
  'chart-5': 'bg-[var(--chart-5)] text-white',
}

export const softBg: Record<string, string> = {
  primary: 'bg-primary/10 text-primary',
  accent: 'bg-accent/12 text-accent',
  'chart-1': 'bg-[var(--chart-1)]/12 text-[var(--chart-1)]',
  'chart-2': 'bg-[var(--chart-2)]/12 text-[var(--chart-2)]',
  'chart-3': 'bg-[var(--chart-3)]/12 text-[var(--chart-3)]',
  'chart-4': 'bg-[var(--chart-4)]/12 text-[var(--chart-4)]',
  'chart-5': 'bg-[var(--chart-5)]/12 text-[var(--chart-5)]',
}
