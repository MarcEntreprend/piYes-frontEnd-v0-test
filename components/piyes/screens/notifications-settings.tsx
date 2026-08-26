// components/piyes/screens/notifications-settings.tsx

'use client'

import { useState } from 'react'
import { Bell, Mail, Smartphone, ShieldAlert, Megaphone, Check } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { loadPrefs, savePrefs } from '@/lib/data/notifications'
import { Toggle } from '../toggle'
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
  { key: 'push', label: 'Pouse (push)', hint: 'Notifikasyon sou aparèy ou', Icon: Bell, section: 'channels' },
  { key: 'email', label: 'Imèl', hint: 'Rekapitilatif sou boit mail', Icon: Mail, section: 'channels' },
  { key: 'sms', label: 'SMS', hint: 'Mesaj esms pou tranzaksyon', Icon: Smartphone, section: 'channels' },
  { key: 'security', label: 'Sekirite', hint: 'Aktivite ak koneksyon', Icon: ShieldAlert, section: 'categories' },
  { key: 'promotions', label: 'Pwomosyon', hint: 'Ofr ak bonis piYès', Icon: Megaphone, section: 'categories' },
]

export function NotificationsSettingsScreen() {
  const { back } = useNav()
  const { showToast } = useToast()
  const [prefs, setPrefs] = useState(() => ({ ...loadPrefs() }))
  const [saved, setSaved] = useState(false)

  const sections: { key: 'channels' | 'categories'; title: string }[] = [
    { key: 'channels', title: 'Kanal yo' },
    { key: 'categories', title: 'Kategori' },
  ]

  const handleSave = () => {
    savePrefs()
    setSaved(true)
    showToast('Paramèt yo anrejistre!', 'success')
    setTimeout(back, 700)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Paramèt notifikasyon" onBack={back} />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {sections.map((section) => (
            <section key={section.key}>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {section.title}
              </p>
              <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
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
            </section>
          ))}

          <p className="text-xs leading-relaxed text-muted-foreground">
            Kèlkeswa chwa ou, nou toujou voye mesaj enpòtan sou sekirite kont ou.
          </p>

          {saved && (
            <div className="flex items-center gap-2 rounded-2xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-semibold text-success">
              <Check className="size-4" strokeWidth={2.6} />
              Paramèt yo anrejistre.
            </div>
          )}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          <button
            onClick={handleSave}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 active:scale-[0.97]"
          >
            Anrejistre
          </button>
        </div>
      </div>
    </div>
  )
}