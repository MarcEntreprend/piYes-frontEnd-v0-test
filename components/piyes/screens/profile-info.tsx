'use client'

import { BadgeCheck, ShieldCheck, Copy, Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { useNav } from '../navigation'
import { currentUser } from '@/lib/data/user'
import { appConfig } from '@/lib/data/config'
import { cn } from '@/lib/utils'

export function ProfileInfoScreen() {
  const { push, back } = useNav()
  const [copied, setCopied] = useState(false)

  const copyAccount = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Enfòmasyon pèsonèl" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Identity header */}
        <div className="flex flex-col items-center pt-4 text-center">
          <Avatar
            initials={currentUser.initials}
            color={currentUser.avatarColor}
            src={currentUser.avatarUrl}
            size="xl"
          />
          <div className="mt-3 flex items-center gap-1.5">
            <h1 className="text-xl font-extrabold leading-tight">{currentUser.fullName}</h1>
            {currentUser.verified ? <BadgeCheck className="size-5 shrink-0 text-primary" /> : null}
          </div>
          <p className="text-sm font-semibold text-primary">{currentUser.tag}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{currentUser.phone}</p>
        </div>

        {/* Verified banner */}
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-success/10 px-4 py-3 text-success">
          <ShieldCheck className="size-5 shrink-0" />
          <p className="text-sm font-semibold">Idantite ou verifye</p>
        </div>

        {/* Account number */}
        <button
          onClick={copyAccount}
          className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3.5 transition active:scale-[0.98]"
        >
          <div className="text-left">
            <p className="text-xs font-medium text-muted-foreground">Nimewo kont</p>
            <p className="font-mono text-sm font-semibold">{currentUser.accountNumber ?? 'PY-0017-4421'}</p>
          </div>
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
              copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
            )}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Kopye' : 'Kopye'}
          </span>
        </button>

        {/* Details */}
        <div className="mt-6 divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <DetailRow label="Non konplè" value={currentUser.fullName} />
          <DetailRow label="Tag" value={currentUser.tag} />
          <DetailRow label="Telefòn" value={currentUser.phone} />
          <DetailRow label="Imèl" value={currentUser.email} />
          <DetailRow label="Peyi" value="Ayiti" />
        </div>

        {/* Related actions */}
        <div className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {[
            { label: 'Verifye idantite', to: 'identity-verification' as const },
            { label: 'Kòd QR mwen', to: 'receive' as const },
            { label: 'Sekirite ak kòd sekrè', to: 'security' as const },
          ].map((row, i) => (
            <button
              key={row.label}
              onClick={() => push(row.to)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary"
              style={{ borderTop: i === 0 ? undefined : '1px solid var(--color-border)' }}
            >
              <span className="flex-1 font-semibold">{row.label}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        <button onClick={back} className="mt-8 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          {appConfig.appName} · vèsyon {appConfig.version}
        </p>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-right text-[15px] font-semibold">{value}</span>
    </div>
  )
}
