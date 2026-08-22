'use client'

import { ChevronRight, Bell, Shield, Eye, UserCheck, FileText, Info, HelpCircle, KeyRound, Lock, CreditCard, Calculator, Globe, SlidersHorizontal, Headset, MessageSquareHeart } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { appConfig } from '@/lib/data/config'
import { currentUser } from '@/lib/data/user'
import { Avatar } from '../avatar'

type Row = {
  label: string
  hint?: string
  to?: Parameters<ReturnType<typeof useNav>['push']>[0]
  Icon: typeof Bell
}

export function SettingsScreen() {
  const { push, back } = useNav()

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: 'Kont',
      rows: [
        { Icon: Lock, label: 'Sekirite ak PIN', to: 'security' },
        { Icon: CreditCard, label: 'Bank ak MonCash', to: 'wallet' },
        { Icon: KeyRound, label: 'Kle peman', to: 'keys-management' },
        { Icon: Shield, label: 'Jere kle idantite', to: 'keys-settings' },
        { Icon: Globe, label: 'Kle API · Open Banking', to: 'open-banking' },
      ],
    },
    {
      title: 'Zouti',
      rows: [
        { Icon: Calculator, label: 'Zouti finansye', to: 'financial-tools' },
        { Icon: CreditCard, label: 'Kat vityèl', to: 'cards-hub' },
        { Icon: SlidersHorizontal, label: 'Paramèt avanse', to: 'advanced' },
      ],
    },
    {
      title: 'Preferans',
      rows: [
        { Icon: Bell, label: 'Notifikasyon', to: 'notifications' },
        { Icon: Eye, label: 'Vi prive', to: 'privacy-settings' },
        { Icon: Shield, label: 'Paramèt notifikasyon', to: 'notifications-settings' },
      ],
    },
    {
      title: 'Sou piYès',
      rows: [
        { Icon: Info, label: 'Sou piYès', to: 'legal' },
        { Icon: FileText, label: 'Kondisyon yo', to: 'legal' },
        { Icon: UserCheck, label: 'Vi prive (règleman)', to: 'legal' },
        { Icon: HelpCircle, label: 'Èd ak sipò', to: 'help-center' },
        { Icon: Headset, label: 'Kontakte sipò', to: 'support' },
        { Icon: MessageSquareHeart, label: 'Fè yon fidbak', to: 'feedback' },
      ],
    },
  ]

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <button
          onClick={() => push('profile')}
          className="flex w-full items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-border transition active:scale-[0.98]"
        >
          <Avatar initials={currentUser.initials} color={currentUser.avatarColor} size="lg" />
          <div className="flex-1 text-left">
            <p className="font-extrabold leading-tight">{currentUser.fullName}</p>
            <p className="text-sm text-muted-foreground">{currentUser.tag}</p>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>

        {groups.map((group) => (
          <div key={group.title} className="mt-6">
            <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {group.title}
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {group.rows.map((row, i) => {
                const Icon = row.Icon
                return (
                  <button
                    key={row.label}
                    onClick={() => row.to && push(row.to, { legalType: row.label === 'Kondisyon yo' ? 'terms' : row.label === 'Vi prive (règleman)' ? 'privacy' : 'about' })}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
                    style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Icon className="size-4.5" strokeWidth={2.1} />
                    </span>
                    <span className="flex-1 font-semibold">{row.label}</span>
                    {row.hint ? <span className="text-sm text-muted-foreground">{row.hint}</span> : null}
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          {appConfig.appName} · vèsyon {appConfig.version}
        </p>

        <button onClick={back} className="mt-4 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>
      </div>
    </div>
  )
}
