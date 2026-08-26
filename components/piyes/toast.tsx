'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'info' | 'success' | 'error'

type Toast = { id: number; message: string; type: ToastType }

const ToastContext = createContext<{ showToast: (message: string, type?: ToastType) => void } | null>(
  null,
)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const idRef = useRef(0)
  const timerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setToast({ id: ++idRef.current, message, type })
    timerRef.current = window.setTimeout(() => setToast(null), 3500)
  }, [])

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          aria-atomic="true"
          className="pointer-events-none absolute inset-x-4 top-12 z-[90] animate-[piyes-rise_0.3s]"
        >
          <div className="pointer-events-auto mx-auto flex max-w-88 items-center gap-3 rounded-2xl bg-neutral-900/90 p-3.5 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
            <span
              className={cn(
                toast.type === 'error' && 'text-destructive',
                toast.type === 'success' && 'text-success',
                toast.type === 'info' && 'text-primary-foreground',
              )}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="size-5" />
              ) : toast.type === 'success' ? (
                <CheckCircle2 className="size-5" />
              ) : (
                <Info className="size-5" />
              )}
            </span>
            <p className="flex-1 text-xs font-bold leading-snug">{toast.message}</p>
            <button
              type="button"
              aria-label="Fèmen"
              onClick={() => setToast(null)}
              className="shrink-0 text-white/60 transition active:scale-90 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}
