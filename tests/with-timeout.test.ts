import { describe, it, expect, vi, afterEach } from 'vitest'
import { withTimeout } from '@/src/lib/withTimeout'

describe('withTimeout', () => {
  afterEach(() => vi.useRealTimers())

  it('resuelve si la promesa llega antes del límite', async () => {
    vi.useFakeTimers()
    const p = withTimeout(Promise.resolve('ok'), 3000)
    await vi.advanceTimersByTimeAsync(1000)
    await expect(p).resolves.toBe('ok')
  })

  it('rechaza con AppError TIMEOUT al agotarse el límite', async () => {
    vi.useFakeTimers()
    const p = withTimeout(new Promise<string>(() => {}), 3000)
    const check = expect(p).rejects.toMatchObject({ code: 'TIMEOUT' })
    await vi.advanceTimersByTimeAsync(3000)
    await check
  })
})
