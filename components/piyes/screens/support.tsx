'use client'

import { Headset, MessageSquare, Phone, Mail } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'
import { appConfig } from '@/lib/data/config'
import type { SupportChannel } from '@/lib/types'

const channelIcons: Record<SupportChannel['key'], typeof Phone> = {
  chat: MessageSquare,
  call: Phone,
  email: Mail,
}

const channelActions: Record<SupportChannel['key'], string | null> = {
  chat: 'help-center',
  call: 'tel:+50928100000',
  email: 'mailto:sipot@piyes.ht',
}

export function SupportScreen() {
  const { push } = useNav()

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Sipò" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="mt-4 flex flex-col items-center text-center">
          <span className="animate-pop flex size-20 items-center justify-center rounded-[1.75rem] bg-primary/10 text-primary">
            <Headset className="size-10" strokeWidth={1.6} />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold leading-tight">Kisa nou ka ede w?</h2>
          <p className="mt-2 max-w-64 text-sm text-muted-foreground">
            Ekip piYès la la pou ou chak jou. Chwazi kanal ou pito a.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          {appConfig.supportChannels.map((c) => {
            const Icon = channelIcons[c.key]
            const action = channelActions[c.key]
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => action?.startsWith('tel:') || action?.startsWith('mailto:')
                  ? (window.location.href = action)
                  : push((action ?? 'help-center') as never)}
                className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-tight">{c.label}</span>
                  <span className="block truncate text-sm text-muted-foreground">{c.sub}</span>
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
          {appConfig.supportAvailability}
        </p>
      </div>
    </div>
  )
}
