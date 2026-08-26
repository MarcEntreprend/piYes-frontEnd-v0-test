// components/piyes/screens/my-qr-code.tsx

'use client'

import { useState } from 'react'
import { Copy, Check, Share2, QrCode } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { PrimaryButton } from '../primary-button'
import { currentUser } from '@/lib/data/user'
import { copyText } from '@/lib/clipboard'
import { useToast } from '../toast'
import { useNav } from '../navigation'
import { cn } from '@/lib/utils'

export function MyQRCodeScreen() {
  const { back } = useNav()
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  const copyTag = async () => {
    const ok = await copyText(
      `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`,
    )
    setCopied(ok)
    showToast(ok ? 'Tag ou kopye!' : 'Kopi pa reyisi.', ok ? 'success' : 'error')
    setTimeout(() => setCopied(false), 1600)
  }

  const shareTag = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Peye m sou piYès',
          text: `Voye m lajan sou piYès via ${currentUser.tag}`,
          url: `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`,
        })
        return
      }
      throw new Error('no-share')
    } catch {
      const ok = await copyText(
        `https://piyes.ht/pay?to=${currentUser.tag}&type=tag`,
      )
      showToast(
        ok ? 'Lyen an kopye! W ka pataje l kounye a.' : 'Pa p pataje kounye a.',
        ok ? 'success' : 'error',
      )
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader title="Resevwa lajan" onBack={back} />

      <div className="flex min-h-0 flex-1 flex-col">
        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          <div className="mx-auto w-full max-w-md space-y-5 pt-2">
            {/* Profile section */}
            <section className="flex flex-col items-center">
              <div className="relative">
                <Avatar
                  initials={currentUser.initials}
                  color={currentUser.avatarColor}
                  src={currentUser.avatarUrl}
                  size="lg"
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-success text-[8px] font-black text-white ring-2 ring-background">
                  ✓
                </span>
              </div>
              <p className="mt-3 text-lg font-extrabold">{currentUser.fullName}</p>
              <p className="text-sm font-semibold text-primary">
                {currentUser.tag}
              </p>
            </section>

            {/* QR card */}
            <section className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/70">
              <div className="relative aspect-square w-[85%] mx-auto">
                <QrPlaceholder />
                <div className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                  <QrCode className="size-6" strokeWidth={2.2} />
                </div>
              </div>
            </section>

            {/* Tag copy button */}
            <section>
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Tag ou
              </p>

              <button
                onClick={copyTag}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition active:scale-[0.98]"
              >
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-medium text-muted-foreground">
                    Klike pou kopye
                  </p>
                  <p className="text-sm font-bold text-primary">
                    {currentUser.tag}
                  </p>
                </div>
                <span
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
                    copied
                      ? 'bg-success/15 text-success'
                      : 'bg-secondary text-foreground',
                  )}
                >
                  {copied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  {copied ? 'Kopye!' : 'Kopye'}
                </span>
              </button>
            </section>

            {/* Info note */}
            <div className="rounded-xl bg-secondary/60 px-4 py-3 text-center">
              <p className="text-xs text-muted-foreground">
                Tout moun ki gen tag ou a ka voye w lajan dirèkteman.
              </p>
            </div>
          </div>
        </div>

        {/* Sticky action */}
        <div className="shrink-0 border-t border-border/70 bg-background/95 px-5 pb-4 pt-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <PrimaryButton onClick={shareTag}>
              <Share2 className="size-5" />
              Pataje tag ou
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function QrPlaceholder() {
  // Deterministic decorative QR-like grid (not a real code).
  const cells = 21
  const pattern = Array.from({ length: cells * cells }, (_, i) => {
    const x = i % cells
    const y = Math.floor(i / cells)
    const finder =
      (x < 7 && y < 7) ||
      (x >= cells - 7 && y < 7) ||
      (x < 7 && y >= cells - 7)
    if (finder) {
      const lx = x % (cells - 7 || 1)
      return x === 0 ||
        x === 6 ||
        y === 0 ||
        y === 6 ||
        (x >= 2 && x <= 4 && y >= 2 && y <= 4) ||
        lx === 0
        ? 1
        : 0
    }
    return (x * 13 + y * 7 + x * y) % 3 === 0 ? 1 : 0
  })
  return (
    <div
      className="grid h-full w-full gap-0.5"
      style={{ gridTemplateColumns: `repeat(${cells}, 1fr)` }}
      aria-hidden="true"
    >
      {pattern.map((on, i) => (
        <span
          key={i}
          className={cn(
            'rounded-[1px]',
            on ? 'bg-foreground' : 'bg-transparent',
          )}
        />
      ))}
    </div>
  )
}