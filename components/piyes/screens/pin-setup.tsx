'use client'

import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Keypad } from '../keypad'
import { WEAK_PINS } from '../pin-overlay'
import { cn } from '@/lib/utils'
import { useNav } from '../navigation'

const LENGTH = 4

export function PinSetupScreen() {
  const { replace } = useNav()
  const [step, setStep] = useState<'create' | 'confirm'>('create')
  const [first, setFirst] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (pin.length !== LENGTH) return
    if (step === 'create') {
      // Codes trop faibles — refusés dès la création.
      if (WEAK_PINS.has(pin)) {
        setError('Kòd twò fèb. Pa sèvi ak yon sekans evidan (egz. 1234).')
        const t = setTimeout(() => {
          setPin('')
          setError(null)
        }, 1200)
        return () => clearTimeout(t)
      }
      setFirst(pin)
      setStep('confirm')
      setPin('')
    } else {
      if (pin === first) {
        const t = setTimeout(() => replace('home'), 350)
        return () => clearTimeout(t)
      }
      setError('Kòd yo pa menm. Kòmanse ankò.')
      const t = setTimeout(() => {
        setPin('')
        setStep('create')
        setFirst('')
        setError(null)
      }, 900)
      return () => clearTimeout(t)
    }
  }, [pin, step, first, replace])

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader />

      <div className="flex flex-1 flex-col items-center px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-success/12 text-success">
          <ShieldCheck className="size-7" strokeWidth={2} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">
          {step === 'create' ? 'Kreye kòd sekrè ou' : 'Konfime kòd la'}
        </h1>
        <p className="mt-1 text-pretty text-muted-foreground">
          {step === 'create'
            ? 'Yon kòd 4 chif pou pwoteje chak peman.'
            : 'Antre menm kòd la yon lòt fwa.'}
        </p>

        <div className={cn('mt-10 flex gap-4', error && 'animate-[piyes-shake_0.4s]')}>
          {Array.from({ length: LENGTH }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'size-4 rounded-full transition-all duration-200',
                error
                  ? 'bg-destructive'
                  : i < pin.length
                    ? 'scale-110 bg-primary'
                    : 'bg-input',
              )}
            />
          ))}
        </div>
        {error ? (
          <p className="mt-4 max-w-64 text-sm font-semibold text-destructive">{error}</p>
        ) : null}

        <div className="mt-auto w-full pb-4">
          <Keypad
            onKey={(d) => setPin((p) => (p.length < LENGTH ? p + d : p))}
            onDelete={() => setPin((p) => p.slice(0, -1))}
          />
        </div>
      </div>
    </div>
  )
}
