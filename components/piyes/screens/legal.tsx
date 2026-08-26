'use client'

import { FileText, Shield, Info } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { useNav } from '../navigation'

const content: Record<string, { title: string; Icon: typeof Info; body: string[] }> = {
  about: {
    title: 'Sou piYès',
    Icon: Info,
    body: [
      'piYès se yon aplikasyon fintech ki fèt pou tout moun an Ayiti — senp, klè e an sekirite.',
      'Ou ka voye, resevwa e peye an goud, ak MonCash oswa bank ou. Fasil pou tout moun.',
      'Fèt ak anpil atansyon pou yon eksperyans bèl e fasil, pou tout laj.',
    ],
  },
  terms: {
    title: 'Kondisyon yo',
    Icon: FileText,
    body: [
      'Lè ou itilize piYès, ou dakò ak kondisyon sèvis yo.',
      'Ou responsab pou enfòmasyon ou yo rete kòrèk, epi pou sekirite kòd sekrè ou.',
      'Nou ka modifie kondisyon yo nenpòt lè. Nou pral avèti ou sou chanjman enpòtan.',
    ],
  },
  privacy: {
    title: 'Vi prive',
    Icon: Shield,
    body: [
      'Nou pwoteje enfòmasyon pèsonèl ou yo epi nou pa janm vann yo.',
      'Done ou yo itilize sèlman pou bay sèvis yo e pou sekirite kont ou.',
      'Ou kontwole kisa lòt moun ka wè nan paramèt Vi prive yo.',
    ],
  },
}

export function LegalScreen() {
  const { payload } = useNav()
  const type = payload.legalType ?? 'about'
  const page = content[type]
  const Icon = page.Icon
  const now = new Date()
  const monthYear = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(now)

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title={page.title} />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        <div className="flex justify-center pt-8">
          <span className="flex size-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Icon className="size-8" strokeWidth={2} />
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {page.body.map((p, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </div>

        <p className="mt-6 text-xs text-muted-foreground">Dènye mizajou : {monthYear}</p>

        <p className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>piYès · vèsyon 1.0.0</span>
          <a href="mailto:sipot@piyes.ht" className="font-semibold text-primary hover:underline">
            sipò@piyes.ht
          </a>
          <a href="tel:+50928887766" className="font-semibold text-primary hover:underline">
            +509 2 888 77 66
          </a>
        </p>
      </div>
    </div>
  )
}
