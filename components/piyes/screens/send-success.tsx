// components\piyes\screens\send-success.tsx

'use client'

import { useCallback } from 'react'
import { useNav } from '../navigation'
import { OperationResult } from '../operation-result'

/**
 * Route générique de résultat d'opération (v0 OperationResult).
 * Utilisée par send, transfert international, interbancaire, retrè…
 * Les flux à état local (depo, rechaj) rendent <OperationResult> inline.
 */
export function SendSuccessScreen() {
  const { payload, push, reset, back } = useNav()
  const failed = payload.outcome === 'failed'

  const onTimeout = useCallback(() => reset('home'), [reset])
  const onDone = useCallback(() => reset('home'), [reset])

  return (
    <OperationResult
      status={failed ? 'failed' : 'success'}
      tone={payload.tone}
      eyebrow={payload.resultTitle ?? (failed ? 'Tranzaksyon echwe' : 'Lajan an voye')}
      amount={payload.amount}
      amountSign={failed ? 'none' : payload.tone === 'primary' ? 'auto' : 'auto'}
      reason={payload.reason}
      contact={payload.contact}
      recipientName={!payload.contact ? payload.payerName : undefined}
      authCode={payload.authCode}
      reference={payload.reference}
      txId={payload.txId}
      note={payload.note}
      onTimeout={onTimeout}
      onDone={onDone}
      doneLabel="Fini"
      onViewReceipt={
        !failed && payload.transactionId
          ? () => push('receipt', { transactionId: payload.transactionId })
          : undefined
      }
      onRetry={
        failed
          ? back // revient à l'écran précédent (formulaire toujours en pile)
          : undefined
      }
    />
  )
}
