'use client'

import { useState } from 'react'
import { Landmark, PieChart, Zap, ShieldCheck, ChevronRight } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { Logo } from '../logo'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { appConfig } from '@/lib/data/config'
import type { OnboardingSlide } from '@/lib/types'
import { cn } from '@/lib/utils'

const slideIcons: Record<OnboardingSlide['icon'], typeof Landmark> = {
  bank: Landmark,
  stats: PieChart,
  speed: Zap,
  security: ShieldCheck,
}

export function OnboardingScreen() {
  const { push } = useNav()
  const slides = appConfig.onboardingSlides
  const [step, setStep] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  const slide = slides[step]
  const Icon = slideIcons[slide.icon]
  const isLast = step === slides.length - 1

  /** Marque l'onboarding comme vu (persisté) puis passe à l'accueil public. */
  const complete = () => {
    try {
      localStorage.setItem('piyes-onboarding-seen', '1')
    } catch {
      /* noop */
    }
    push('welcome')
  }

  const next = () => {
    if (isLast) complete()
    else setStep((s) => s + 1)
  }

  return (
    <div
      className="flex h-full flex-col bg-primary text-primary-foreground"
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX == null) return
        const dx = e.changedTouches[0].clientX - touchStartX
        if (dx < -50 && !isLast) setStep((s) => Math.min(s + 1, slides.length - 1))
        if (dx > 50 && step > 0) setStep((s) => s - 1)
        setTouchStartX(null)
      }}
    >
      <StatusBar dark />

      <div className="flex items-center justify-between px-6 pt-4">
        <Logo className="[&_span]:text-primary-foreground" />
        <button
          type="button"
          onClick={complete}
          className="rounded-full px-4 py-2 text-sm font-bold text-primary-foreground/80 transition hover:bg-white/10 active:scale-95"
        >
          Pase
        </button>
      </div>

      <div key={step} className="animate-rise flex flex-1 flex-col items-center justify-center px-8 text-center">
        <span className="flex size-32 items-center justify-center rounded-[3rem] bg-white/12 shadow-inner">
          <Icon className="size-16" strokeWidth={1.5} />
        </span>
        <p className="mt-8 text-xs font-bold uppercase tracking-widest text-primary-foreground/70">
          {slide.subtitle}
        </p>
        <h1 className="mt-2 text-balance text-3xl font-extrabold leading-tight">{slide.title}</h1>
        <p className="mt-3 text-pretty text-base leading-relaxed text-primary-foreground/80">
          {slide.description}
        </p>
      </div>

      <div className="px-6 pb-8">
        <div className="mb-5 flex justify-center gap-2">
          {slides.map((s, i) => (
            <span
              key={s.key}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i === step ? 'w-7 bg-white' : 'w-2.5 bg-white/35',
              )}
            />
          ))}
        </div>
        <PrimaryButton variant="onPrimary" onClick={next}>
          {isLast ? 'Kòmanse' : 'Suivan'}
          {!isLast ? <ChevronRight className="size-5" /> : null}
        </PrimaryButton>
      </div>
    </div>
  )
}
