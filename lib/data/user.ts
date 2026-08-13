import type { User } from '@/lib/types'

// Mock current user. Replace with a Supabase `profiles` row later.
export const currentUser: User = {
  id: 'usr_001',
  fullName: 'Naïka Jean-Baptiste',
  tag: '@naika',
  phone: '+509 3 44 12 88',
  email: 'naika.jb@gmail.com',
  avatarColor: 'primary',
  initials: 'NJ',
  verified: true,
  balanceHTG: 48250.75,
}
