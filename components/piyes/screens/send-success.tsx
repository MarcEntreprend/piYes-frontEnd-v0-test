// components\piyes\screens\send-success.tsx

'use client'

import { useCallback } from 'react'
import { useNav } from '../navigation'
import { OperationResult } from '../operation-result'
import { updateScheduledPaymentStatus } from '@/lib/data/scheduler'

/**
 * Route générique de résultat d'opération (v0 OperationResult).
 * Utilisée par send, transfert international, interbancaire, retrè…
 * Les flux à état local (depo, rechaj) rendent <OperationResult> inline.
 */
export function SendSuccessScreen() {
  const { payload, push, reset } = useNav()
  const failed = payload.outcome === 'failed'

  // Retour contextuel : paiement d'un rappel planifié → détail du rappel.
  const isSchedulerFlow =
    payload.sourceScreen === 'scheduler-detail' && !!payload.scheduledPaymentId

  const onDone = useCallback(() => {
    if (isSchedulerFlow && !failed && payload.scheduledPaymentId) {
      updateScheduledPaymentStatus(payload.scheduledPaymentId, 'CONFIRMED')
      push('scheduler-detail', {
        scheduledPaymentId: payload.scheduledPaymentId,
        highlightId: payload.scheduledPaymentId,
      })
      return
    }
    reset('home')
  }, [isSchedulerFlow, failed, payload.scheduledPaymentId, push, reset])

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
      onTimeout={() =>
        isSchedulerFlow
          ? push('scheduled-payments')
          : reset('home')
      }
      onDone={onDone}
      doneLabel={isSchedulerFlow ? 'Retounen nan rapèl' : 'Fini'}
      onViewReceipt={
        !failed && payload.transactionId
          ? () => push('receipt', { transactionId: payload.transactionId })
          : undefined
      }
      onRetry={
        failed
          ? () => window.history.back()
          : undefined
      }
    />
  )
}
