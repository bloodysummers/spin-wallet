import { useEffect, useRef, useState } from 'react'
import { Receipt } from '@/src/domain/Receipt'

export type PolledStatus =
  'pending' | 'completed' | 'failed' | 'not_found' | 'long'

// Backoff exponencial: 1s, 2s, 4s, hasta el deadline de 10s.
const FIRST_POLL_MS = 1000
const POLL_DEADLINE_MS = 10000

export function useOperationStatus(
  operationId: string,
  active: boolean,
): { status: PolledStatus; receipt?: Receipt } {
  const [status, setStatus] = useState<PolledStatus>('pending')
  const [receipt, setReceipt] = useState<Receipt | undefined>(undefined)
  const attemptRef = useRef(0)

  useEffect(() => {
    if (!active) return

    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    const deadline = Date.now() + POLL_DEADLINE_MS
    attemptRef.current = 0

    const poll = async () => {
      if (cancelled) return

      try {
        const res = await fetch(`/api/wallet/movements/${operationId}`)
        if (cancelled) return

        if (res.ok) {
          const json = (await res.json()) as {
            data: { status: PolledStatus; receipt?: Receipt }
          }
          const s = json.data.status
          setStatus(s)
          if (json.data.receipt) setReceipt(json.data.receipt)
          if (s === 'completed' || s === 'failed') return
        } else {
          setStatus('not_found')
        }
      } catch {
        // El polling falla (red): se sigue reintentando hasta el deadline.
      }

      const remaining = deadline - Date.now()
      if (remaining <= 0) {
        setStatus('long')
        return
      }

      const delay = Math.min(FIRST_POLL_MS * 2 ** attemptRef.current, remaining)
      attemptRef.current += 1
      timer = setTimeout(poll, delay)
    }

    timer = setTimeout(poll, FIRST_POLL_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [active, operationId])

  return { status, receipt }
}
