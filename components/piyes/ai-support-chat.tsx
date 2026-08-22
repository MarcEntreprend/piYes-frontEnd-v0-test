'use client'

import { useEffect, useRef, useState } from 'react'
import { X, SendHorizonal, Bot, Sparkles } from 'lucide-react'
import { mockSupportReplies, mockSupportFallback } from '@/data'
import { cn } from '@/lib/utils'

type Msg = { id: number; role: 'bot' | 'user'; text: string; time: string }

const GREETING =
  'Bonjou! Mwen se asistan piYès. Mande m kesyon sou **kle yo**, **voye lajan**, **QR**, **vwa**, **depo** oswa **sekirite**.'

function now() {
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date())
}

function answerFor(question: string): string {
  const q = question.toLowerCase()
  const found = mockSupportReplies.find((r) => r.keywords.some((k) => q.includes(k)))
  return found?.answer ?? mockSupportFallback
}

/** Rend les segments **gras** d'une réponse mock. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i}>{p}</strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

export function AiSupportChat({
  context = 'General',
  onClose,
}: {
  context?: string
  onClose: () => void
}) {
  const [messages, setMessages] = useState<Msg[]>([
    { id: 0, role: 'bot', text: GREETING, time: now() },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(1)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const send = () => {
    const text = input.trim()
    if (!text || typing) return
    setMessages((m) => [...m, { id: idRef.current++, role: 'user', text, time: now() }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages((m) => [
        ...m,
        { id: idRef.current++, role: 'bot', text: answerFor(text), time: now() },
      ])
    }, 900)
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Fèmen"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
      />
      <div className="animate-[piyes-rise_0.3s] relative flex h-[78%] flex-col rounded-t-[2rem] bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border px-5 pb-4 pt-5">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Bot className="size-5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-extrabold leading-tight">
              Asistan piYès
              <Sparkles className="size-3.5 text-primary" />
            </p>
            <p className="text-xs text-muted-foreground">Konteks : {context}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fèmen chat la"
            className="flex size-9 items-center justify-center rounded-full bg-secondary transition active:scale-90"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* Messages */}
        <div ref={listRef} className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[80%] rounded-2xl px-3.5 py-2.5',
                  m.role === 'user'
                    ? 'rounded-br-md bg-primary text-primary-foreground'
                    : 'rounded-bl-md bg-secondary',
                )}
              >
                <p className={cn('text-sm leading-relaxed', m.role === 'user' && 'font-semibold')}>
                  {m.role === 'bot' ? <RichText text={m.text} /> : m.text}
                </p>
                <p
                  className={cn(
                    'mt-1 text-right text-[10px] font-medium',
                    m.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground/70',
                  )}
                >
                  {m.time}
                </p>
              </div>
            </div>
          ))}
          {typing ? (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-secondary px-4 py-3">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="size-2 animate-bounce rounded-full bg-muted-foreground/50"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 border-t border-border p-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ekri mesaj ou…"
            className="h-12 flex-1 rounded-2xl bg-secondary px-4 text-sm font-medium outline-none placeholder:text-muted-foreground/70"
          />
          <button
            type="button"
            onClick={send}
            disabled={!input.trim() || typing}
            aria-label="Voye"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all active:scale-90 disabled:opacity-40 disabled:shadow-none"
          >
            <SendHorizonal className="size-5" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  )
}
