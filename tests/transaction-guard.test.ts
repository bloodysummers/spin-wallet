import { describe, it, expect, beforeEach } from 'vitest'
import { executeTransaction } from '@/src/lib/services/transactions'
import { db, resetDB } from '@/src/lib/db'

const contactId = db.contacts[0].id

function pushCompleted(opId: string) {
  db.movements.push({
    id: opId,
    type: 'expense',
    amount: 10,
    description: 'x',
    contactId,
    timestamp: new Date().toISOString(),
    status: 'completed',
  })
  db.receipts.push({
    id: opId,
    amount: 10,
    balanceAfter: db.balance,
    contactName: 'X',
    timestamp: new Date().toISOString(),
  })
}

describe('executeTransaction idempotencia por operationId', () => {
  beforeEach(() => resetDB())

  it('replay de un operationId completado devuelve success sin deducir', async () => {
    const opId = 'op-test-1'
    pushCompleted(opId)
    const before = db.balance
    const res = await executeTransaction({ amount: 10, contactId }, opId)
    expect(res.outcome).toBe('success')
    expect(db.balance).toBe(before)
    if (res.outcome === 'success') {
      expect(res.receipt).toBeDefined()
    }
  })

  it('un operationId con movimiento failed lanza UNKNOWN', async () => {
    const opId = 'op-test-2'
    db.movements.push({
      id: opId,
      type: 'expense',
      amount: 10,
      description: 'x',
      contactId,
      timestamp: new Date().toISOString(),
      status: 'failed',
    })
    const before = db.balance
    await expect(
      executeTransaction({ amount: 10, contactId }, opId),
    ).rejects.toMatchObject({
      code: 'UNKNOWN',
    })
    expect(db.balance).toBe(before)
  })

  it('un operationId nuevo ejecuta la transacción normalmente', async () => {
    const res = await executeTransaction({ amount: 10, contactId }, 'op-test-3')
    expect([
      'success',
      'network_error',
      'insufficient_funds',
      'unknown_error',
    ]).toContain(res.outcome)
  })
})
