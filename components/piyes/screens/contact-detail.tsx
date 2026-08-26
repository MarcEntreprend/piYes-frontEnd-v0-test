// components/piyes/screens/contact-detail.tsx

'use client'

import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowDownLeft,
  Star,
  MessageSquare,
  ChevronRight,
  UserPlus,
  Check,
  Pencil,
  Trash2,
  CalendarClock,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { PrimaryButton } from '../primary-button'
import { useNav } from '../navigation'
import { useToast } from '../toast'
import { transactions } from '@/lib/data/transactions'
import {
  contacts as contactStore,
  toggleFavorite,
  updateContact,
  removeContact,
} from '@/lib/data/contacts'
import {
  getFriendship,
  requestFriendship,
  acceptFriendship,
  cancelFriendship,
  removeFriendship,
  incomingFriendshipRequests,
  type FriendState,
} from '@/lib/data/friendship'
import { formatShortHTG, isCredit } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Contact } from '@/lib/types'

export function ContactDetailScreen() {
  const { payload, push, back } = useNav()
  const { showToast } = useToast()
  const stored = contactStore.find((c) => c.id === payload.contact?.id)
  const contact: Contact | undefined = stored ?? payload.contact

  const [favorite, setFavorite] = useState(contact?.favorite ?? false)
  const [friendState, setFriendState] = useState<FriendState>(
    contact ? getFriendship(contact.id) : 'none',
  )
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(contact?.name ?? '')
  const [editTag, setEditTag] = useState(contact?.tag ?? '')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState(contact?.phone ?? '')
  const [showDelete, setShowDelete] = useState(false)

  if (!contact) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <StatusBar />
        <ScreenHeader title="Kontak" onBack={back} />
        <p className="mt-16 text-center text-muted-foreground">Kontak pa jwenn.</p>
      </div>
    )
  }

  const isManual = contact.id.startsWith('man_')
  const incomingReq = incomingFriendshipRequests.find((r) => r.from.id === contact.id)

  const withContact = transactions.filter(
    (tx) => tx.counterpartyTag === contact.tag || tx.title === contact.name,
  )
  const lastInteraction = [...withContact].sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())[0]

  const doFavorite = () => {
    const fav = toggleFavorite(contact.id)
    setFavorite(fav)
    showToast(fav ? 'Ajoute nan favori!' : 'Retire nan favori.', 'info')
  }

  const saveEdit = () => {
    const cleanTag = editTag.trim().startsWith('@') ? editTag.trim() : `@${editTag.trim()}`
    const validTag = cleanTag.length >= 4 ? cleanTag.toLowerCase().replace(/[^a-z0-9_@]/g, '') : contact.tag
    if (editEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      showToast('Imèl la pa valid.', 'error')
      return
    }
    if (editPhone && editPhone.replace(/\D/g, '').length < 8) {
      showToast('Telefòn lan dwe gen 8 chif.', 'error')
      return
    }
    updateContact(contact.id, { name: editName.trim() || contact.name, tag: validTag, phone: editPhone })
    contact.name = editName.trim() || contact.name
    contact.tag = validTag
    contact.phone = editPhone
    setEditing(false)
    showToast('Kontak la mete ajou!', 'success')
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusBar />
      <ScreenHeader
        title={editing ? 'Modifye kontak' : 'Kontak'}
        onBack={back}
        right={
          isManual && !editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Modifye"
              className="flex size-10 items-center justify-center rounded-full bg-secondary transition-all active:scale-90"
            >
              <Pencil className="size-4.5" strokeWidth={2.2} />
            </button>
          ) : null
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-5">
        <div className="mx-auto w-full max-w-md space-y-5 pt-2">
          {/* Identity */}
          <div className="flex flex-col items-center text-center">
            <Avatar
              initials={contact.initials}
              color={contact.avatarColor}
              src={contact.avatarUrl}
              size="xl"
            />
            {editing ? (
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-3 h-11 w-52 rounded-xl border border-border/70 bg-card px-3 text-center text-lg font-extrabold outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12"
              />
            ) : (
              <h1 className="mt-3 text-xl font-extrabold">{contact.name}</h1>
            )}
            {editing ? (
              <>
                <input
                  value={editTag}
                  onChange={(e) => setEditTag(e.target.value)}
                  placeholder="@tag"
                  className="mt-2 h-11 w-52 rounded-xl border border-border/70 bg-card px-3 text-center text-sm font-semibold text-primary outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12"
                />
                <input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="imèl@egzanp.com"
                  inputMode="email"
                  className="mt-2 h-11 w-52 rounded-xl border border-border/70 bg-card px-3 text-center text-sm font-medium outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12"
                />
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+509 …"
                  inputMode="tel"
                  className="mt-2 h-11 w-52 rounded-xl border border-border/70 bg-card px-3 text-center text-sm font-medium outline-none shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/12"
                />
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-primary">{contact.tag}</p>
                {contact.phone ? <p className="mt-1 text-sm text-muted-foreground">{contact.phone}</p> : null}
              </>
            )}
            {isManual && !editing && (
              <span className="mt-2 rounded-full bg-secondary/60 px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                Kontak manyèl · pa yon itilizatè piYès
              </span>
            )}
          </div>

          {/* Dernière interaction — V0: lastTransactionDate */}
          {!editing && (
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
              <span className="flex size-9 items-center justify-center rounded-xl bg-secondary">
                <CalendarClock className="size-4.5" strokeWidth={2.1} />
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Dènye entèraksyon</p>
                <p className="text-sm font-semibold">
                  {lastInteraction
                    ? new Date(lastInteraction.dateISO).toLocaleDateString('fr-HT', { day: 'numeric', month: 'long', year: 'numeric' })
                    : 'Okenn entèraksyon'}
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          {!editing && (
            <>
              <div className="grid grid-cols-4 gap-2">
                <Action
                  icon={ArrowUpRight}
                  label="Voye"
                  onClick={() => push('send-amount', { contact })}
                />
                <Action
                  icon={ArrowDownLeft}
                  label="Mande"
                  onClick={() => {
                    if (friendState !== 'friends') {
                      showToast('Ou dwe vin zanmi anvan pou mande lajan.', 'error')
                      return
                    }
                    push('request-payment', {})
                  }}
                />
                <Action
                  icon={CalendarClock}
                  label="Rapèl"
                  onClick={() => {
                    if (friendState !== 'friends') {
                      showToast('Ou dwe vin zanmi anvan pou planifye.', 'error')
                      return
                    }
                    push('scheduler-create', { title: `Rapel ${contact.name.split(' ')[0]}` })
                  }}
                />
                <Action
                  icon={Star}
                  label="Favori"
                  onClick={doFavorite}
                  active={favorite}
                />
              </div>

              {/* Friendship section */}
              <section>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Zanmitay
                </p>
                <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
                  {friendState === 'friends' ? (
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2 text-sm font-bold text-success">
                        <Check className="size-4" strokeWidth={3} /> Ou zanmi
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          removeFriendship(contact.id)
                          setFriendState('none')
                          showToast('Ou retire zanmitay la.', 'info')
                        }}
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Retire
                      </button>
                    </div>
                  ) : friendState === 'outgoing' ? (
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-accent">Demann voye — n ap tann…</p>
                      <button
                        type="button"
                        onClick={() => {
                          cancelFriendship(contact.id)
                          setFriendState('none')
                          showToast('Demann lan anile.', 'info')
                        }}
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Anile
                      </button>
                    </div>
                  ) : friendState === 'incoming' || incomingReq ? (
                    <div>
                      <p className="text-sm font-semibold text-accent">
                        {incomingReq?.from.name ?? contact.name} vle vin zanmi avèk ou.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <PrimaryButton
                          className="h-11 flex-2 text-sm"
                          onClick={() => {
                            if (incomingReq) acceptFriendship(incomingReq.id)
                            else acceptFriendship(`fr_${contact.id}`)
                            setFriendState('friends')
                            showToast('Zanmitay aksepte!', 'success')
                          }}
                        >
                          <Check className="size-4" strokeWidth={3} /> Aksepte
                        </PrimaryButton>
                        <PrimaryButton
                          variant="secondary"
                          className="h-11 flex-1 text-sm"
                          onClick={() => {
                            cancelFriendship(contact.id)
                            setFriendState('none')
                            showToast('Demann lan refize.', 'info')
                          }}
                        >
                          Refize
                        </PrimaryButton>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        requestFriendship(contact.id)
                        setFriendState('outgoing')
                        showToast(`Demann zanmitay voye ba ${contact.name}.`, 'success')
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 py-3 text-sm font-bold text-primary transition hover:bg-primary/10 active:scale-[0.98]"
                    >
                      <UserPlus className="size-4.5" />
                      Vin zanmi
                    </button>
                  )}
                </div>
              </section>
            </>
          )}

          {/* Edit actions */}
          {editing && (
            <div className="space-y-2">
              <PrimaryButton disabled={!editName.trim()} onClick={saveEdit}>
                Enrejistre chanjman yo
              </PrimaryButton>
              <PrimaryButton variant="secondary" onClick={() => setEditing(false)}>
                Anile
              </PrimaryButton>
            </div>
          )}

          {/* Interactions & Recent transactions */}
          {!editing && (
            <>
              <button
                onClick={() => push('transfer-interactions', { contact })}
                className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageSquare className="size-5" strokeWidth={2.2} />
                </span>
                <span className="flex-1">
                  <span className="block font-bold leading-tight">Entèraksyon yo</span>
                  <span className="block text-sm text-muted-foreground">
                    {withContact.length} tranzaksyon ansanm
                  </span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" />
              </button>

              {withContact.length > 0 && (
                <>
                  <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Dènye tranzaksyon
                  </p>
                  <div className="space-y-2.5">
                    {withContact.slice(0, 3).map((tx) => {
                      const credit = isCredit(tx.type)
                      return (
                        <button
                          key={tx.id}
                          onClick={() => push('transaction', { transactionId: tx.id })}
                          className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 text-left shadow-sm transition hover:bg-secondary active:scale-[0.98]"
                        >
                          <span
                            className={cn(
                              'flex size-9 items-center justify-center rounded-full',
                              credit ? 'bg-success/12 text-success' : 'bg-secondary text-foreground',
                            )}
                          >
                            {credit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                          </span>
                          <span className="flex-1 text-sm font-semibold">{tx.title}</span>
                          <span className={cn('text-sm font-bold tabular-nums', credit && 'text-success')}>
                            {formatShortHTG(tx.amountHTG)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}

              {/* Delete — manual contacts only */}
              {isManual && (
                <button
                  type="button"
                  onClick={() => setShowDelete(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/8 py-3.5 font-bold text-destructive transition hover:bg-destructive/15 active:scale-[0.98]"
                >
                  <Trash2 className="size-4" />
                  Efase kontak sa a
                </button>
              )}
            </>
          )}

          <button
            onClick={back}
            className="w-full py-2 text-center text-sm font-semibold text-primary hover:underline"
          >
            Retounen
          </button>
        </div>
      </div>

      {/* Delete confirm */}
      {showDelete && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8">
          <button
            type="button"
            aria-label="Fèmen"
            onClick={() => setShowDelete(false)}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm animate-[piyes-rise_0.2s]"
          />
          <div className="animate-pop relative w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl">
            <div className="flex flex-col items-center pt-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
                <Trash2 className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">Efese kontak la?</h2>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                « {contact.name} » ap disparèt nan lis kontak ou.
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                <PrimaryButton
                  className="bg-destructive shadow-destructive/25"
                  onClick={() => {
                    removeContact(contact.id)
                    back()
                  }}
                >
                  Wi, efase
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => setShowDelete(false)}>
                  Anile
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================ ACTION
function Action({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: typeof ArrowUpRight
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl py-3 transition-transform active:scale-95"
    >
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-2xl transition-colors',
          active
            ? 'bg-accent/15 text-accent ring-1 ring-accent/20'
            : 'border border-border/70 bg-card text-foreground shadow-sm hover:bg-secondary',
        )}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="text-xs font-semibold">{label}</span>
    </button>
  )
}