'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, ImageUp, Trash2, X, Check, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

const CROP_SIZE = 256

/**
 * Menu avatar + éditeur de recadrage circulaire (drag + zoom),
 * export canvas 256×256 en dataURL — portage v0 Profile avatar.
 */
export function AvatarEditor({
  currentSrc,
  initials,
  onSave,
  onRemove,
  onClose,
}: {
  currentSrc?: string
  initials: string
  onSave: (dataUrl: string) => void
  onRemove: () => void
  onClose: () => void
}) {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  // Charger l'image sélectionnée.
  const pickFile = () => fileRef.current?.click()

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImageSrc(String(reader.result))
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // Drag du cadrage.
  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return
    setOffset({ x: e.clientX - dragRef.current.x, y: e.clientY - dragRef.current.y })
  }
  const onPointerUp = () => {
    dragRef.current = null
  }

  // Export circulaire 256px.
  const exportCrop = () => {
    const img = imgRef.current
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = CROP_SIZE
    canvas.height = CROP_SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.save()
    ctx.beginPath()
    ctx.arc(CROP_SIZE / 2, CROP_SIZE / 2, CROP_SIZE / 2, 0, Math.PI * 2)
    ctx.clip()

    // Image "cover" : le plus petit côté remplit le conteneur.
    const scale = Math.max(CROP_SIZE / img.naturalWidth, CROP_SIZE / img.naturalHeight) * zoom
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    ctx.drawImage(img, (CROP_SIZE - w) / 2 + offset.x, (CROP_SIZE - h) / 2 + offset.y, w, h)
    ctx.restore()
    onSave(canvas.toDataURL('image/jpeg', 0.9))
  }

  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />

      {!imageSrc ? (
        /* ---------------------------------------------- Menu principal */
        <div className="animate-[piyes-rise_0.3s] relative w-full rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-input" />
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Foto pwofil</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fèmen"
              className="flex size-9 items-center justify-center rounded-full bg-secondary"
            >
              <X className="size-4.5" />
            </button>
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={pickFile}
              className="flex items-center gap-3 rounded-2xl bg-secondary p-4 text-left transition active:scale-[0.98]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ImageUp className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1">
                <span className="block font-bold leading-tight">Chwazi nan galri a</span>
                <span className="block text-sm text-muted-foreground">JPG oswa PNG</span>
              </span>
            </button>

            <button
              type="button"
              onClick={pickFile}
              disabled
              className="flex items-center gap-3 rounded-2xl bg-secondary p-4 text-left opacity-50"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Camera className="size-5" strokeWidth={2.2} />
              </span>
              <span className="flex-1">
                <span className="block font-bold leading-tight">Pran yon foto</span>
                <span className="block text-sm text-muted-foreground">Kamera pa disponib nan vèsyon web la</span>
              </span>
            </button>

            {currentSrc ? (
              <button
                type="button"
                onClick={() => {
                  onRemove()
                  onClose()
                }}
                className="flex items-center gap-3 rounded-2xl bg-destructive/8 p-4 text-left transition active:scale-[0.98]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                  <Trash2 className="size-5" strokeWidth={2.2} />
                </span>
                <span className="flex-1 font-bold text-destructive">Retire foto a</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        /* -------------------------------------------------- Crop modal */
        <div className="animate-[piyes-rise_0.3s] relative flex max-h-[92%] w-full flex-col overflow-y-auto rounded-t-[2rem] bg-card p-6 pb-8 shadow-2xl">
          <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-input" />
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Kadre foto a</h2>
            <button
              type="button"
              onClick={() => setImageSrc(null)}
              aria-label="Retounen"
              className="flex size-9 items-center justify-center rounded-full bg-secondary"
            >
              <X className="size-4.5" />
            </button>
          </div>

          {/* Zone de recadrage */}
          <div
            className="relative mx-auto mt-5 aspect-square w-60 touch-none select-none overflow-hidden rounded-full ring-4 ring-primary/30"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(el) => {
                if (el && el.complete && el.naturalWidth > 0) imgRef.current = el
              }}
              src={imageSrc}
              alt={initials}
              draggable={false}
              onLoad={(e) => {
                imgRef.current = e.currentTarget
              }}
              className="absolute inset-0 h-full w-full cursor-grab object-cover active:cursor-grabbing"
              style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
            />
          </div>

          {/* Zoom */}
          <div className="mt-5 flex items-center gap-3 px-2">
            <button
              type="button"
              onClick={() => {
                setZoom(1)
                setOffset({ x: 0, y: 0 })
              }}
              aria-label="Reyajiste"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition active:scale-90"
            >
              <RotateCcw className="size-4" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-2 w-full accent-[var(--primary)]"
            />
          </div>

          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => setImageSrc(null)}
              className="flex-1 rounded-xl border border-border py-3 text-xs font-bold text-muted-foreground transition active:scale-95"
            >
              Anile
            </button>
            <button
              type="button"
              onClick={exportCrop}
              className={cn(
                'flex flex-[2] items-center justify-center gap-1.5 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-95',
              )}
            >
              <Check className="size-4" /> Sèvi ak foto sa a
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
