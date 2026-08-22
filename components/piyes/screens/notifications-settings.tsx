'use client'

import { useState } from 'react'
import { Bell, Mail, Smartphone, ShieldAlert, Megaphone, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { loadPrefs, savePrefs } from '@/lib/data/notifications'
import type { NotificationPrefs } from '@/lib/types'
import { cn } from '@/lib/utils'

type PrefKey = keyof NotificationPrefs

type Setting = {
  key: PrefKey
  label: string
  hint: string
  Icon: typeof Bell
  section: 'channels' | 'categories'
}

const settings: Setting[] = [
  { key: 'push', label: 'Pouse (push)', hint: 'Notifikasyon sou aparÃ¨y ou', Icon: Bell, section: 'channels' },
  { key: 'email', label: 'ImÃ¨l', hint: 'Rekapitilatif sou boit mail', Icon: Mail, section: 'channels' },
  { key: 'sms', label: 'SMS', hint: 'Mesaj esms pou tranzaksyon', Icon: Smartphone, section: 'channels' },
  { key: 'security', label: 'Sekirite', hint: 'Aktivite ak koneksyon', Icon: ShieldAlert, section: 'categories' },
  { key: 'promotions', label: 'Pwomosyon', hint: 'Ofr ak bonis piYÃ¨s', Icon: Megaphone, section: 'categories' },
]

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors',
        on ? 'bg-primary' : 'bg-input',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 size-6 rounded-full bg-white shadow transition-transform',
          on ? 'translate-x-5.5' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

export function NotificationsSettingsScreen() {
  const { back } = useNav()
  const [prefs, setPrefs] = useState(() => ({ ...loadPrefs() }))
  const [saved, setSaved] = useState(false)

  const sections: { key: 'channels' | 'categories'; title: string }[] = [
    { key: 'channels', title: 'Kanal yo' },
    { key: 'categories', title: 'Kategori' },
  ]

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="ParamÃ¨t notifikasyon" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {sections.map((section) => (
          <div key={section.key}>
            <h2 className="mb-2 mt-5 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {section.title}
            </h2>
            <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {settings
                .filter((s) => s.section === section.key)
                .map((s, i) => {
                  const Icon = s.Icon
                  return (
                    <div
                      key={s.key}
                      className="flex items-center gap-3 px-4 py-3.5"
                      style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
                    >
                      <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                        <Icon className="size-4.5" strokeWidth={2.1} />
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold leading-tight">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.hint}</p>
                      </div>
                      <Toggle
                        on={prefs[s.key]}
                        onToggle={() => {
                          setPrefs((p) => ({ ...p, [s.key]: !p[s.key] }))
                          setSaved(false)
                        }}
                      />
                    </div>
                  )
                })}
            </div>
          </div>
        ))}

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          KÃ¨lkeswa chwa ou, nou toujou voye mesaj enpÃ²tan sou sekirite kont ou.
        </p>

        {saved ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-success/10 px-4 py-3 text-sm font-semibold text-success">
            <Check className="size-4" strokeWidth={2.6} />
            ParamÃ¨t yo anrejistre.
          </div>
        ) : null}
      </div>

      <div className="px-6 pb-8">
        <button
          onClick={() => {
            savePrefs()
      setSaved(true)
            setTimeout(back, 700)
          }}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 active:scale-[0.97]"
        >
          Anrejistre
        </button>
      </div>
    </div>
  )
}
