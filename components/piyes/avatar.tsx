'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { avatarBg } from './tokens'

export function Avatar({
  initials,
  color = 'primary',
  size = 'md',
  src,
  className,
  viewable = true,
}: {
  initials: string
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  src?: string
  className?: string
  /** Allow opening the fullscreen photo viewer when a src photo exists. */
  viewable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const sizes = {
    sm: 'size-9 text-xs',
    md: 'size-11 text-sm',
    lg: 'size-14 text-base',
    xl: 'size-20 text-2xl',
  }

  const hasPhoto = !!src

  return (
    <>
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold tracking-tight',
          !hasPhoto && (avatarBg[color] ?? avatarBg.primary),
          sizes[size],
          hasPhoto && viewable && 'cursor-pointer',
          className,
        )}
        aria-hidden={!hasPhoto}
        onClick={
          hasPhoto && viewable
            ? (e) => {
                e.stopPropagation()
                setOpen(true)
              }
            : undefined
        }
      >
        {hasPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={initials} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </span>

      {/* Fullscreen photo viewer */}
      {open ? (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm animate-[piyes-rise_0.2s]" />
          <div
            role="button"
            tabIndex={0}
            aria-label="Fèmen"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-14 z-10 flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition active:scale-90"
          >
            <X className="size-6" strokeWidth={2.2} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={initials}
            className="relative max-h-[70vh] max-w-[85%] rounded-3xl object-contain shadow-2xl animate-[piyes-pop_0.25s_ease-out_both]"
          />
        </div>
      ) : null}
    </>
  )
}
