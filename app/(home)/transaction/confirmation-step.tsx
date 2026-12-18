import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import { ActionResponse, AppError } from '@/src/domain/AppError'
import { Receipt } from '@/src/domain/Receipt'
import { TransactionResult } from '@/src/domain/TransactionResult'
import { useOperationStatus } from '@/src/hooks/useOperationStatus'
import { withTimeout } from '@/src/lib/withTimeout'
import { Button } from '@/src/components/Button'
import { Skeleton } from '@/src/components/Skeleton'
import { formatMoney } from '@/src/utils/balance'
import { StepProps } from './wizard'
import { executeTransactionAction } from './actions'

const CLIENT_TIMEOUT_MS = 3000

function ReceiptCard({ receipt }: { receipt: Receipt }) {
  return (
    <div className="w-full rounded-xl bg-purple-950 p-6 text-white">
      <p className="text-xs uppercase tracking-widest text-purple-200">
        Comprobante
      </p>
      <p className="mt-2 text-2xl font-extrabold tabular-nums">
        {formatMoney(receipt.amount)}
      </p>
      <div className="mt-4 flex flex-col gap-1 text-sm text-purple-100">
        <p>Para: {receipt.contactName}</p>
        <p>Folio: {receipt.id}</p>
        <p>Fecha: {new Date(receipt.timestamp).toLocaleString('es-MX')}</p>
        <p>Saldo restante: {formatMoney(receipt.balanceAfter)}</p>
      </div>
    </div>
  )
}

export default function ConfirmationStep({
  contactId,
  amount,
  operation,
  goToStep,
}: StepProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const [operationId, setOperationId] = useState<string>(
    () => operation ?? uuidv4(),
  )

  const mutation = useMutation<ActionResponse<TransactionResult>>({
    mutationFn: () =>
      withTimeout(
        executeTransactionAction(
          { amount: String(amount), contactId },
          operationId,
        ),
        CLIENT_TIMEOUT_MS,
      ),
    onSuccess: (res) => {
      if (res.ok && res.data.outcome === 'success') {
        queryClient.invalidateQueries({ queryKey: ['balance'] })
        queryClient.invalidateQueries({ queryKey: ['movements'] })
      }
    },
  })

  const { mutate } = mutation

  const startedFor = useRef<string | null>(null)

  useEffect(() => {
    if (startedFor.current === operationId) return
    startedFor.current = operationId
    mutate()
  }, [operationId, mutate])

  const retry = () => {
    setOperationId(uuidv4())
  }

  const isTimeout =
    mutation.isError &&
    mutation.error instanceof AppError &&
    mutation.error.code === 'TIMEOUT'

  const { status, receipt } = useOperationStatus(operationId, isTimeout)

  useEffect(() => {
    if (status === 'completed' || status === 'failed') {
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['movements'] })
    }
  }, [status, queryClient])

  if (mutation.isPending && !isTimeout) {
    return (
      <section className="flex flex-col items-center gap-6 rounded-2xl bg-white p-10 shadow-lg">
        <Skeleton className="h-16 w-16 rounded-full" />
        <p className="text-sm text-slate-500">Enviando tu transacción…</p>
      </section>
    )
  }

  if (isTimeout) {
    if (status === 'completed' && receipt) {
      return (
        <section className="flex flex-col items-center gap-6 rounded-2xl bg-white p-10 shadow-lg">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
            ✓
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            ¡Transacción exitosa!
          </h2>
          <ReceiptCard receipt={receipt} />
          <Button onClick={() => router.push('/')}>Volver al inicio</Button>
        </section>
      )
    }

    if (status === 'failed') {
      return (
        <section className="flex flex-col items-center gap-4 rounded-2xl bg-white p-8 shadow-lg">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl text-rose-600">
            ✕
          </div>
          <p className="text-center text-sm text-slate-700">
            La operación no se completó. Verifica tu saldo en el inicio antes de
            intentar de nuevo.
          </p>
          <Button onClick={() => router.push('/')}>Volver al inicio</Button>
        </section>
      )
    }

    if (status === 'long') {
      return (
        <section className="flex flex-col items-center gap-4 rounded-2xl bg-white p-8 shadow-lg">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl text-amber-600">
            ⏳
          </div>
          <p className="text-center text-sm text-slate-700">
            La operación está tomando más de lo esperado. Regresa al inicio y
            actualiza tus movimientos para verificar su estado. No repitas la
            operación.
          </p>
          <Button onClick={() => router.push('/')}>Volver al inicio</Button>
        </section>
      )
    }

    return (
      <section className="flex flex-col items-center gap-6 rounded-2xl bg-white p-10 shadow-lg">
        <Skeleton className="h-16 w-16 rounded-full" />
        <p className="text-center text-sm text-slate-700">
          Tu transacción está siendo procesada. No repitas la operación.
        </p>
      </section>
    )
  }

  const res = mutation.data
  const result = res?.ok ? res.data : null
  const appError = res && !res.ok ? res.error : null

  return (
    <section className="flex flex-col gap-6 rounded-2xl bg-white p-8 shadow-lg">
      {result?.outcome === 'success' ? (
        <div className="flex flex-col items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
            ✓
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            ¡Transacción exitosa!
          </h2>

          <ReceiptCard receipt={result.receipt} />

          <Button onClick={() => router.push('/')}>Volver al inicio</Button>
        </div>
      ) : result ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl text-rose-600">
            ✕
          </div>

          {result.outcome === 'network_error' && (
            <p className="text-center text-sm text-slate-700">
              Error de red. No se pudo contactar al servidor. Tu saldo no fue
              modificado.
            </p>
          )}
          {result.outcome === 'insufficient_funds' && (
            <p className="text-center text-sm text-slate-700">
              Fondos insuficientes. El saldo disponible cambió antes de
              confirmar la transacción.
            </p>
          )}
          {result.outcome === 'unknown_error' && (
            <p className="text-center text-sm text-slate-700">
              Ocurrió un error inesperado. Tu saldo no fue modificado.
            </p>
          )}
          {result.outcome === 'invalid_contact' && (
            <p className="text-center text-sm text-slate-700">
              El destinatario de la transacción no es válido.
            </p>
          )}

          <div className="flex gap-4">
            {(result.outcome === 'network_error' ||
              result.outcome === 'unknown_error') && (
              <Button onClick={retry}>Reintentar</Button>
            )}
            <Button
              variant="secondary"
              className="w-1/3 shrink-0"
              onClick={() => goToStep('summary')}
            >
              Volver al resumen
            </Button>
          </div>
        </div>
      ) : appError ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl text-rose-600">
            ✕
          </div>
          <p className="text-center text-sm text-slate-700">
            {appError.message}
          </p>
          <Button
            variant="secondary"
            className="w-1/3 shrink-0"
            onClick={() => goToStep('summary')}
          >
            Corregir
          </Button>
        </div>
      ) : (
        <p className="text-center text-sm text-slate-500">
          No se pudo completar la operación.
        </p>
      )}
    </section>
  )
}
