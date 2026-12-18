import { describe, it, expect, beforeEach } from 'vitest'
import { validateTransaction } from '@/src/lib/services/transactions'
import { resetDB } from '@/src/lib/db'

describe('validateTransaction', () => {
  beforeEach(() => resetDB())

  it('rechaza monto cero', async () => {
    await expect(
      validateTransaction({ amount: 0, contactId: 'contact-1' }),
    ).rejects.toMatchObject({ code: 'INVALID_AMOUNT' })
  })

  it('rechaza monto negativo', async () => {
    await expect(
      validateTransaction({ amount: -10, contactId: 'contact-1' }),
    ).rejects.toMatchObject({ code: 'INVALID_AMOUNT' })
  })

  it('rechaza monto mayor al saldo', async () => {
    await expect(
      validateTransaction({ amount: 8501, contactId: 'contact-1' }),
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_FUNDS' })
  })

  it('rechaza destinatario inexistente', async () => {
    await expect(
      validateTransaction({ amount: 100, contactId: 'ghost' }),
    ).rejects.toMatchObject({ code: 'MISSING_RECIPIENT' })
  })

  it('acepta transacción válida', async () => {
    await expect(
      validateTransaction({ amount: 100, contactId: 'contact-1' }),
    ).resolves.toBeUndefined()
  })
})
