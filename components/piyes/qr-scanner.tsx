// components/piyes/qr-scanner.tsx

'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import {
  X,
  Zap,
  ZapOff,
  RefreshCcw,
  Camera,
  ArrowLeft,
  CheckCircle,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * QrScanner (port v0) — vraie caméra via html5-qrcode.
 * Flash/torch, sélection multi-caméras persistée, frame + ligne de scan CSS.
 * Sans framer-motion : animation 100% CSS (pas de dépendance ajoutée).
 */

const containerId = 'piyes-qr-reader-container'

export function QrScanner({
  onScan,
  onClose,
  title = 'Eskane QR kòd',
  onUnavailable,
}: {
  onScan: (decodedText: string) => void
  onClose: () => void
  title?: string
  /** Appelé si aucune caméra n'est disponible / refusée (fallback UI parent) */
  onUnavailable?: (message: string) => void
}) {
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([])
  const [currentCameraId, setCurrentCameraId] = useState<string | null>(null)
  const [showCameraMenu, setShowCameraMenu] = useState(false)
  const [isFlashOn, setIsFlashOn] = useState(false)
  const [hasFlash, setHasFlash] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan

  useEffect(() => {
    let stopped = false

    const startScanning = async (cameraId: string) => {
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop()
        } catch {
          /* déjà stoppé */
        }
      }
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      try {
        await scanner.start(
          cameraId,
          { fps: 20, qrbox: { width: 260, height: 260 }, aspectRatio: 1.0 },
          (decodedText) => {
            // Un seul déclenchement : on stoppe avant de router.
            scannerRef.current?.stop().catch(() => {})
            onScanRef.current(decodedText)
          },
          () => {
            /* frames sans QR — ignorer */
          },
        )
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const caps = scanner.getRunningTrackCapabilities() as any
          setHasFlash(!!caps?.torch)
        } catch {
          setHasFlash(false)
        }
      } catch (err) {
        console.error('Error starting scanner', err)
        { setError('Kamera a pa ka demare — verifye pèmisyon yo.'); onUnavailable?.('Kamera a pa ka demare — verifye pèmisyon yo.') }
      }
    }

    const init = async () => {
      try {
        let lastId: string | null = null
        try {
          lastId = localStorage.getItem('piyes-last-camera')
        } catch {
          /* noop */
        }
        const devices = await Html5Qrcode.getCameras()
        if (stopped) return
        setCameras(devices)
        if (devices.length === 0) {
          { setError('Pa gen kamera detekte sou aparèy sa a.'); onUnavailable?.('Pa gen kamera detekte sou aparèy sa a.') }
          return
        }
        let initial =
          lastId && devices.find((d) => d.id === lastId)
            ? lastId
            : devices.find(
                (d) =>
                  d.label.toLowerCase().includes('back') ||
                  d.label.toLowerCase().includes('arrière') ||
                  d.label.toLowerCase().includes('rear'),
              )?.id ?? devices[0].id
        setCurrentCameraId(initial)
        await startScanning(initial)
      } catch (err) {
        console.error('Error getting cameras', err)
        { setError('Aksè kamera refize — otorize kamera a nan navigatè a.'); onUnavailable?.('Aksè kamera refize — otorize kamera a nan navigatè a.') }
      } finally {
        if (!stopped) setIsInitializing(false)
      }
    }

    void init()

    return () => {
      stopped = true
      setShowCameraMenu(false)
      scannerRef.current
        ?.stop()
        .then(() => scannerRef.current?.clear())
        .catch(() => {})
    }
  }, [])

  const selectCamera = async (cameraId: string) => {
    setCurrentCameraId(cameraId)
    try {
      localStorage.setItem('piyes-last-camera', cameraId)
    } catch {
      /* noop */
    }
    setShowCameraMenu(false)
    // re-démarrage : passe par le même chemin que l'init
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
      } catch {
        /* noop */
      }
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      try {
        await scanner.start(
          cameraId,
          { fps: 20, qrbox: { width: 260, height: 260 }, aspectRatio: 1.0 },
          (decodedText) => {
            scannerRef.current?.stop().catch(() => {})
            onScanRef.current(decodedText)
          },
          () => {},
        )
      } catch {
        setError('Kamera a pa ka demare.')
      }
    }
  }

  const switchCamera = async () => {
    if (cameras.length < 2 || !currentCameraId) return
    const idx = cameras.findIndex((c) => c.id === currentCameraId)
    const next = cameras[(idx + 1) % cameras.length]
    await selectCamera(next.id)
  }

  const toggleFlash = async () => {
    if (!scannerRef.current || !hasFlash) return
    try {
      const next = !isFlashOn
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await scannerRef.current.applyVideoConstraints({ advanced: [{ torch: next } as any] })
      setIsFlashOn(next)
    } catch (err) {
      console.error('Error toggling flash', err)
    }
  }

  return (
    <div className="fixed inset-0 z-90 flex flex-col overflow-hidden bg-black">
      {/* Masque le cadre de scan par défaut de la librairie */}
      <style>{`
        #${containerId} video { object-fit: cover !important; width: 100% !important; height: 100% !important; }
        #${containerId} [id^="qr-shaded-region"] { border: none !important; background: transparent !important; }
      `}</style>

      {/* Vue caméra plein écran */}
      <div id={containerId} className="absolute inset-0 h-full w-full" />

      {/* Overlay UI */}
      <div className="pointer-events-none absolute inset-0 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4 pointer-events-auto">
          <button
            onClick={onClose}
            aria-label="Fèmen"
            className="p-2 text-white transition-transform active:scale-90"
          >
            <ArrowLeft size={26} />
          </button>
          <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
          <div className="w-10" />
        </div>

        {/* Zone de scan centrale */}
        <div className="relative flex flex-1 items-center justify-center">
          <div className="absolute inset-0 flex flex-col">
            <div className="flex-1 bg-black/50" />
            <div className="flex flex-row">
              <div className="flex-1 bg-black/50" />
              <div className="relative h-[280px] w-[280px]">
                {/* Coins du cadre */}
                <div className="absolute left-0 top-0 h-11 w-11 rounded-tl-3xl border-l-4 border-t-4 border-white" />
                <div className="absolute right-0 top-0 h-11 w-11 rounded-tr-3xl border-r-4 border-t-4 border-white" />
                <div className="absolute bottom-0 left-0 h-11 w-11 rounded-bl-3xl border-b-4 border-l-4 border-white" />
                <div className="absolute bottom-0 right-0 h-11 w-11 rounded-br-3xl border-b-4 border-r-4 border-white" />

                {/* Ligne de scan animée — CSS pur */}
                <div className="piyes-scanline absolute left-5 right-5 z-10 h-1 rounded-full bg-primary shadow-[0_0_18px_var(--color-primary)]" />

                <div className="absolute inset-0 animate-pulse rounded-3xl bg-white/5" />
              </div>
              <div className="flex-1 bg-black/50" />
            </div>
            <div className="flex-1 bg-black/50" />
          </div>

          {/* Instruction */}
          <div className="absolute left-0 right-0 top-[calc(50%+150px)] px-10 text-center">
            <p className="text-xs font-medium leading-relaxed text-white/80 drop-shadow-md">
              Mete QR kòd piYès la andedan kad la pou eskane otomatikman.
            </p>
          </div>
        </div>

        {/* Contrôles bas */}
        <div className="relative flex items-center justify-center gap-8 bg-gradient-to-t from-black/80 to-transparent p-8 pb-16 pointer-events-auto">
          {hasFlash ? (
            <button
              onClick={toggleFlash}
              aria-label="Flash"
              className={cn(
                'flex size-14 items-center justify-center rounded-full transition-all active:scale-90',
                isFlashOn
                  ? 'bg-white text-black shadow-[0_0_22px_rgba(255,255,255,0.6)]'
                  : 'border border-white/20 bg-white/10 text-white backdrop-blur-xl',
              )}
            >
              {isFlashOn ? <Zap size={24} fill="currentColor" /> : <ZapOff size={24} />}
            </button>
          ) : null}

          {cameras.length > 1 ? (
            <div className="relative">
              <button
                onClick={() => setShowCameraMenu((v) => !v)}
                aria-label="Chwazi kamera"
                className="flex size-14 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur-xl transition-all active:scale-90"
              >
                <Camera size={24} />
              </button>
              <ChevronDown className="absolute -bottom-1 -right-1 size-5 rounded-full bg-neutral-800 p-0.5 text-white/80" />

              {/* Menu sélection caméra */}
              {showCameraMenu ? (
                <>
                  <button
                    aria-label="Fèmen meni a"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setShowCameraMenu(false)}
                  />
                  <div className="absolute bottom-[4.5rem] left-1/2 z-50 w-64 -translate-x-1/2 animate-[piyes-rise_0.25s] rounded-3xl border border-white/10 bg-neutral-900/95 p-2 shadow-2xl backdrop-blur-xl">
                    <div className="no-scrollbar max-h-60 overflow-y-auto">
                      {cameras.map((camera) => (
                        <button
                          key={camera.id}
                          onClick={() => void selectCamera(camera.id)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-bold transition-colors',
                            currentCameraId === camera.id
                              ? 'bg-primary text-primary-foreground'
                              : 'text-white/80 hover:bg-white/5',
                          )}
                        >
                          <span className="truncate pr-2">
                            {camera.label || `Kamera ${camera.id.substring(0, 4)}`}
                          </span>
                          {currentCameraId === camera.id ? (
                            <CheckCircle size={16} />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          ) : null}

          {cameras.length > 1 ? (
            <button
              onClick={switchCamera}
              aria-label="Chanje kamera"
              className="flex size-14 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-xl backdrop-blur-xl transition-all active:scale-90"
            >
              <RefreshCcw size={24} />
            </button>
          ) : null}
        </div>
      </div>

      {/* État initialisation */}
      {isInitializing && !error ? (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black">
          <span className="size-12 animate-spin rounded-full border-4 border-white/20 border-t-white" />
          <p className="text-sm font-bold uppercase tracking-widest text-white/60">
            N ap chaje kamera a…
          </p>
        </div>
      ) : null}

      {/* Erreur caméra */}
      {error ? (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-black px-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-destructive/15 text-destructive">
            <X className="size-8" strokeWidth={2.4} />
          </span>
          <p className="max-w-72 text-sm font-medium leading-relaxed text-white/80">{error}</p>
          <button
            onClick={onClose}
            className="rounded-2xl bg-white/10 px-6 py-3 text-sm font-bold text-white transition active:scale-95"
          >
            Fèmen
          </button>
        </div>
      ) : null}
    </div>
  )
}
