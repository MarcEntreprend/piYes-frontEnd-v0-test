'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, Sparkles, ChevronRight } from 'lucide-react'
import { PrimaryButton } from './primary-button'
import { useNav } from './navigation'
import { parseAiMessage } from '@/lib/data/ai'
import { mockVoiceTranscriptions } from '@/data'
import type { Contact, ParsedTransaction } from '@/lib/types'
import { cn } from '@/lib/utils'

type VoiceStep = 'idle' | 'recording' | 'processing' | 'reformulate' | 'confirm'

function formatTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** Modale « Di sa ou vle fè » — dictée vocale → parse IA → confirmation → transfert/demande. */
export function VoiceActionModal({ onClose }: { onClose: () => void }) {
  const { push } = useNav()
  const [step, setStep] = useState<VoiceStep>('idle')
  const [recordingTime, setRecordingTime] = useState(0)
  const [parsed, setParsed] = useState<ParsedTransaction | null>(null)
  const [edited, setEdited] = useState('')
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current)
    },
    [],
  )

  const startRecording = () => {
    setStep('recording')
    setRecordingTime(0)
    timerRef.current = window.setInterval(() => setRecordingTime((t) => t + 1), 1000)
  }

  const stopRecording = async () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setStep('processing')
    const transcription =
      mockVoiceTranscriptions[Math.floor(Math.random() * mockVoiceTranscriptions.length)]
    let result = await parseAiMessage(transcription)
    // Repli sur un exemple connu si la transcription simulée n'est pas parsable.
    if (result.type === 'error') result = await parseAiMessage(mockVoiceTranscriptions[0])
    setParsed(result)
    setEdited(result.rephrased)
    setStep('reformulate')
  }

  const finalConfirm = async () => {
    setStep('processing')
    const result = await parseAiMessage(edited)
    setParsed(result)
    setStep('confirm')
  }

  const execute = () => {
    if (!parsed || parsed.type === 'error') return
    onClose()
    let contact: Contact | undefined
    if (parsed.contact) {
      contact = {
        id: `ai_${Date.now()}`,
        name: parsed.contact,
        tag: `@${parsed.contact.toLowerCase()}`,
        phone: '',
        initials: parsed.contact.slice(0, 2).toUpperCase(),
        avatarColor: 'primary',
        favorite: false,
      }
    }
    push(parsed.type === 'transfer' ? 'send-amount' : 'request-payment', {
      amount: parsed.amount,
      ...(contact ? { contact } : {}),
    })
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={() => { onClose(); }}
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-pop relative w-full rounded-[2rem] bg-card p-7 shadow-2xl">
        {step === 'idle' || step === 'recording' || step === 'processing' ? (
          <div className="flex flex-col items-center text-center">
            <h2 className="text-lg font-extrabold">Di sa ou vle fè</h2>
            <p className="mt-1 max-w-56 text-sm text-muted-foreground">
              « Voye 500 goud bay Ronald » · « Mande Sarah 1250 gourdes »
            </p>
            <div className="relative mt-7">
              {step === 'recording' ? (
                <span className="absolute inset-0 animate-ping rounded-full bg-destructive/30" />
              ) : null}
              <button
                type="button"
                onClick={step === 'recording' ? stopRecording : startRecording}
                disabled={step === 'processing'}
                aria-label={step === 'recording' ? 'Stop' : 'Anrejistre'}
                className={cn(
                  'relative flex size-28 items-center justify-center rounded-full text-white shadow-xl transition-all active:scale-95',
                  step === 'recording' ? 'bg-destructive' : 'bg-primary',
                )}
              >
                {step === 'processing' ? (
                  <span className="size-8 animate-spin rounded-full border-[3px] border-white border-t-transparent" />
                ) : (
                  <Mic className="size-11" strokeWidth={2} />
                )}
              </button>
            </div>
            {step === 'recording' ? (
              <p className="mt-4 font-mono text-lg font-bold text-destructive">{formatTime(recordingTime)}</p>
            ) : step === 'processing' ? (
              <p className="mt-4 text-sm font-semibold text-muted-foreground">N ap analize vwa ou…</p>
            ) : (
              <p className="mt-4 text-xs text-muted-foreground">Peze mikro a pou kòmanse</p>
            )}
            {step !== 'processing' ? (
              <button
                type="button"
                onClick={onClose}
                className="mt-5 py-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Fèmen
              </button>
            ) : null}
          </div>
        ) : null}

        {step === 'reformulate' ? (
          <div className="space-y-3">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" /> Sa nou tande — korije si bezwen
            </p>
            <textarea
              autoFocus
              rows={2}
              value={edited}
              onChange={(e) => setEdited(e.target.value)}
              className="w-full resize-none rounded-2xl border border-input bg-background p-4 text-sm font-bold outline-none focus:border-primary focus:ring-4 focus:ring-primary/12"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-border bg-card py-3 text-xs font-bold text-muted-foreground transition active:scale-95"
              >
                Anile
              </button>
              <button
                type="button"
                onClick={finalConfirm}
                className="flex-[2] rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-95"
              >
                Konfime
              </button>
            </div>
          </div>
        ) : null}

        {step === 'confirm' && parsed && parsed.type !== 'error' ? (
          <div>
            <div className="text-center">
              <h3 className="text-xl font-extrabold tracking-tight">Tout bon?</h3>
            </div>
            <div className="my-4 divide-y divide-border border-y border-border py-1">
              <Row
                label="Operasyon"
                value={
                  <span className={cn('text-xs font-black uppercase tracking-widest', parsed.type === 'transfer' ? 'text-primary' : 'text-success')}>
                    {parsed.type === 'transfer' ? 'Voye' : 'Resevwa'}
                  </span>
                }
              />
              <Row
                label="Montan"
                value={
                  <span className="text-xl font-extrabold tabular-nums">
                    {new Intl.NumberFormat('fr-FR').format(parsed.amount ?? 0)} HTG
                  </span>
                }
              />
              <Row label="Kontak" value={<span className="font-bold">{parsed.contact ?? '—'}</span>} />
            </div>
            <PrimaryButton onClick={execute}>
              Kontinye vers {parsed.type === 'transfer' ? 'Transfè a' : 'Demann lan'}
              <ChevronRight className="size-4.5" />
            </PrimaryButton>
            <button
              type="button"
              onClick={() => setStep('reformulate')}
              className="mt-2 w-full py-2 text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              Modifye fraz la
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
      {value}
    </div>
  )
}
