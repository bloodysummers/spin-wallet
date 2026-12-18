// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useOperationStatus } from '@/src/hooks/useOperationStatus'

const fetchMock = vi.fn()

const ok = (data: unknown) => ({ ok: true, json: async () => ({ data }) })

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useOperationStatus', () => {
  it('no sondea si no está activo', async () => {
    const { result } = renderHook(() => useOperationStatus('op-1', false))
    await act(async () => {
      vi.advanceTimersByTimeAsync(5000)
    })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current.status).toBe('pending')
  })

  it('la primera consulta ocurre a 1s y se detiene al completarse', async () => {
    fetchMock.mockResolvedValue(
      ok({
        status: 'completed',
        receipt: {
          id: 'op-1',
          amount: 500,
          contactName: 'Carlos Mendoza',
          timestamp: '2025-12-15T12:00:00Z',
          balanceAfter: 8000,
        },
      }),
    )
    const { result } = renderHook(() => useOperationStatus('op-1', true))
    await act(async () => {
      vi.advanceTimersByTimeAsync(500)
    })
    expect(fetchMock).not.toHaveBeenCalled() // la primera poll es a 1s
    await act(async () => {
      vi.advanceTimersByTimeAsync(1000)
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.current.status).toBe('completed')
    expect(result.current.receipt?.id).toBe('op-1')
    await act(async () => {
      vi.advanceTimersByTimeAsync(5000)
    })
    expect(fetchMock).toHaveBeenCalledTimes(1) // completed detiene el polling
  })

  it('404 → not_found y sigue sondeando', async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({}) })
    const { result } = renderHook(() => useOperationStatus('op-1', true))
    await act(async () => {
      vi.advanceTimersByTimeAsync(1000)
    })
    expect(result.current.status).toBe('not_found')
    await act(async () => {
      vi.advanceTimersByTimeAsync(1000)
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('deadline de 10s → long, con backoff exponencial (1s, 2s, 4s, 8s)', async () => {
    fetchMock.mockResolvedValue(ok({ status: 'pending' }))
    const { result } = renderHook(() => useOperationStatus('op-1', true))
    const advance = async (ms: number) =>
      act(async () => {
        vi.advanceTimersByTimeAsync(ms)
      })
    await advance(1000) // poll 1 en t=1s
    await advance(1000) // poll 2 en t=2s
    await advance(2000) // poll 3 en t=4s
    await advance(4000) // poll 4 en t=8s
    await advance(2000) // poll 5 en t=10s: remaining 0 → long
    expect(fetchMock).toHaveBeenCalledTimes(5)
    expect(result.current.status).toBe('long')
  })

  it('si la red falla, sigue reintentando hasta el deadline', async () => {
    fetchMock.mockRejectedValue(new Error('network down'))
    const { result } = renderHook(() => useOperationStatus('op-1', true))
    await act(async () => {
      vi.advanceTimersByTimeAsync(1000)
    })
    expect(result.current.status).toBe('pending')
    await act(async () => {
      vi.advanceTimersByTimeAsync(1000)
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
