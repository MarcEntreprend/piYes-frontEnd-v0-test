'use client'

import { useEffect, useState } from 'react'
import { MessageCircle, Star, Send } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { cn } from '@/lib/utils'

export function FeedbackScreen() {
  const { back } = useNav()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!sent) return
    const t = setTimeout(back, 2000)
    return () => clearTimeout(t)
  }, [sent, back])

  if (sent) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar dark />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="animate-pop flex size-24 items-center justify-center rounded-full bg-success text-white shadow-2xl">
            <Send className="size-12" strokeWidth={2} />
          </span>
          <h1 className="mt-6 text-2xl font-extrabold leading-tight">Mèsi pou avis ou!</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            N ap li chèk sa byen vit pou n ka amelyore piYès.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Avis ou" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="mt-4 flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-[1.5rem] bg-primary/10 text-primary">
            <MessageCircle className="size-8" strokeWidth={1.7} />
          </span>
          <h2 className="mt-4 text-xl font-extrabold leading-tight">
            Kòman eksperyans ou ye ak piYès?
          </h2>
        </div>

        {/* Stars */}
        <div className="mt-7 flex justify-center gap-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} etoile${n > 1 ? 's' : ''}`}
              className={cn('transition-all active:scale-90', n <= rating ? 'scale-110' : 'opacity-60')}
            >
              <Star
                className={cn(
                  'size-11',
                  n <= rating ? 'fill-[var(--chart-4)] text-[var(--chart-4)]' : 'text-muted-foreground',
                )}
              />
            </button>
          ))}
        </div>

        {/* Comment */}
        <label className="mt-8 block">
          <span className="mb-1.5 block text-sm font-semibold">Kòmantè (opsyonèl)</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={5}
            placeholder="Di nou sa nou renmen oswa sa nou vle n amelyore…"
            className="w-full resize-none rounded-2xl border border-input bg-card px-4 py-3.5 text-sm font-medium outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/12"
          />
        </label>

        <div className="mt-auto pt-6">
          <PrimaryButton
        disabled={rating === 0}
        onClick={() => {
          // Mock : persiste en localStorage (table Supabase à la fusion).
          try {
            const list = JSON.parse(localStorage.getItem('piyes-feedback') ?? '[]')
            list.push({ rating, comment, date: new Date().toISOString() })
            localStorage.setItem('piyes-feedback', JSON.stringify(list))
          } catch {
            /* noop */
          }
          setSent(true)
        }}
      >
            Voye avis la
          </PrimaryButton>
          {rating === 0 ? (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Chwazi yon nòt anvan ou voye.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
