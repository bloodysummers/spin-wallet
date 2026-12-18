import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ outcome: vi.fn() }))

vi.mock('@/src/lib/latency', () => ({
  simulateLatency: async () => {},
  responseDelay: async () => {},
  randomOutcome: h.outcome,
}))

import {
  executeTransaction,
  getMovementStatus,
} from '@/src/lib/services/transactions'
import { db, resetDB } from '@/src/lib/db'

describe('executeTransaction — outcomes', () => {
  beforeEach(() => resetDB())

  it('network_error: saldo intacto, sin movimiento, retryable', async () => {
    h.outcome.mockResolvedValue('network_error')
    const res = await executeTransaction(
      { amount: 100, contactId: 'contact-1' },
      'op-x1',
    )
    expect(res).toEqual({ outcome: 'network_error', retryable: true })
    expect(db.balance).toBe(8500)
    expect(db.movements.find((m) => m.id === 'op-x1')).toBeUndefined()
    expect(db.receipts).toHaveLength(0)
  })

  it('success: descuenta saldo, movimiento completed, comprobante con saldo final', async () => {
    h.outcome.mockResolvedValue('success')
    const res = await executeTransaction(
      { amount: 500, contactId: 'contact-2' },
      'op-x2',
    )
    if (res.outcome !== 'success') throw new Error('se esperaba success')
    expect(db.balance).toBe(8000)
    const mov = db.movements.find((m) => m.id === 'op-x2')
    expect(mov?.status).toBe('completed')
    expect(res.receipt.contactName).toBe('Lucía Ramírez')
    expect(res.receipt.balanceAfter).toBe(8000)
    expect(db.receipts).toHaveLength(1)
  })

  it('insufficient_funds: movimiento failed, saldo intacto, sin comprobante', async () => {
    h.outcome.mockResolvedValue('insufficient_funds')
    const res = await executeTransaction(
      { amount: 100, contactId: 'contact-3' },
      'op-x3',
    )
    expect(res.outcome).toBe('insufficient_funds')
    expect(db.movements.find((m) => m.id === 'op-x3')?.status).toBe('failed')
    expect(db.balance).toBe(8500)
    expect(db.receipts).toHaveLength(0)
  })

  it('unknown_error: movimiento failed, saldo intacto', async () => {
    h.outcome.mockResolvedValue('unknown_error')
    const res = await executeTransaction(
      { amount: 100, contactId: 'contact-1' },
      'op-x4',
    )
    expect(res.outcome).toBe('unknown_error')
    expect(db.movements.find((m) => m.id === 'op-x4')?.status).toBe('failed')
    expect(db.balance).toBe(8500)
  })
})

describe('getMovementStatus', () => {
  beforeEach(() => resetDB())

  it('id inexistente → null', async () => {
    expect(await getMovementStatus('ghost')).toBeNull()
  })

  it('movimiento completed devuelve su comprobante', async () => {
    h.outcome.mockResolvedValue('success')
    await executeTransaction({ amount: 100, contactId: 'contact-1' }, 'op-x5')
    const s = await getMovementStatus('op-x5')
    expect(s?.status).toBe('completed')
    expect(s?.receipt).toBeDefined()
  })

  it('movimiento failed no tiene comprobante', async () => {
    h.outcome.mockResolvedValue('insufficient_funds')
    await executeTransaction({ amount: 100, contactId: 'contact-1' }, 'op-x6')
    const s = await getMovementStatus('op-x6')
    expect(s?.status).toBe('failed')
    expect(s?.receipt).toBeUndefined()
  })
})
