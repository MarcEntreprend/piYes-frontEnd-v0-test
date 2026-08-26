'use client'

import { useState } from 'react'
import { Smartphone, Landmark, Check, ShieldCheck } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { bankOptions, addLinkedAccount } from '@/lib/data/banks'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'

export function AddBankScreen() {
  const { back } = useNav()
  const { showToast } = useToast()
  const [tab, setTab] = useState<'moncash' | 'bank'>('moncash')
  const [selected, setSelected] = useState<string | null>(null)
  const [moncashPhone, setMoncashPhone] = useState('')

  const handleConnect = () => {
    if (tab === 'moncash') {
      const digits = moncashPhone.replace(/\D/g, '').slice(-8)
      if (digits.length < 8) { showToast('Nimewo MonCash la dwe gen 8 chif.', 'error'); return }
      const acc = addLinkedAccount({ kind: 'moncash', phone: digits })
      if (!acc) { showToast('Kont sa a deja konekte.', 'error'); return }
      showToast('MonCash konekte!', 'success')
      back()
      return
    }
    if (!selected) return
    const acc = addLinkedAccount({ kind: 'bank', bankId: selected })
    if (!acc) { showToast('Bank sa a deja konekte.', 'error'); return }
    showToast(`${acc.name} konekte!`, 'success')
    back()
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Konekte yon kont" />

      <div className="flex flex-1 flex-col px-6 pb-8">
        {/* Segmented control */}
        <div className="flex rounded-2xl bg-secondary p-1">
          {(
            [
              { id: 'moncash', label: 'MonCash', icon: Smartphone },
              { id: 'bank', label: 'Bank', icon: Landmark },
            ] as const
          ).map((t) => {
            const Icon = t.icon
            const on = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id)
                  setSelected(null)
                }}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all',
                  on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-4" />
                {t.label}
              </button>
            )
          })}
        </div>

        {tab === 'moncash' ? (
          <div className="mt-6 flex flex-1 flex-col">
            <label className="text-sm font-semibold">Nimewo MonCash ou</label>
            <div className="mt-2 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3.5">
              <span className="text-sm font-bold text-muted-foreground">+509</span>
              <input
                inputMode="tel"
                value={moncashPhone}
                onChange={(e) => setMoncashPhone(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="3 44 00 00"
                className="w-full bg-transparent text-base font-semibold outline-none placeholder:text-muted-foreground/60"
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              N ap voye yon kòd sou WhatsApp ou pou konfime.
            </p>
          </div>
        ) : (
          <div className="no-scrollbar mt-5 flex-1 overflow-y-auto">
            <p className="text-sm font-semibold">Chwazi bank ou</p>
            <div className="mt-3 flex flex-col gap-2.5">
              {bankOptions.map((b) => {
                const on = selected === b.id
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelected(b.id)}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition',
                      on ? 'bg-primary/6 ring-primary' : 'bg-card ring-border',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-xl text-xs font-extrabold',
                        avatarBg[b.logoColor] ?? avatarBg.primary,
                      )}
                    >
                      {b.shortName}
                    </span>
                    <span className="flex-1 font-semibold">{b.name}</span>
                    {on ? (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="size-5 rounded-full ring-1 ring-inset ring-border" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="mb-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" />
            Koneksyon sekirize ak chifman
          </div>
          <PrimaryButton
            disabled={tab === 'bank' ? !selected : moncashPhone.replace(/\D/g, '').length < 8}
            onClick={handleConnect}
          >
            Konekte
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
