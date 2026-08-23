'use client'

import { useEffect, useState } from 'react'
import { Logo } from './logo'

/** Écran de démarrage — logo animé, 1.6 s puis passage à la suite. */
export function Splash({ onComplete }: { onComplete: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1300)
    const t2 = setTimeout(onComplete, 1600)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [onComplete])

  return (
    <div
      className={
        'flex h-full flex-col items-center justify-center bg-primary text-primary-foreground transition-opacity duration-300 ' +
        (leaving ? 'opacity-0' : 'opacity-100')
      }
    >
      <div className="animate-pop scale-125">
        <Logo className="[&_span]:text-primary-foreground" />
      </div>
      <div className="mt-8 flex gap-1.5">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="size-2 animate-bounce rounded-full bg-white/60"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
      <p className="absolute bottom-10 text-xs font-semibold tracking-wide text-primary-foreground/60">
        Lajan ou, senp e an sekirite.
      </p>
    </div>
  )
}
