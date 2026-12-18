import { describe, it, expect } from 'vitest'
import {
  AmountFormSchema,
  TransactionInputSchema,
} from '@/src/domain/Transaction'

const issuesOf = (v: { amount: string; contactId?: string }) => {
  const r = TransactionInputSchema.safeParse(v)
  return r.success
    ? []
    : r.error.issues.map((i) => [String(i.path[0]), i.message])
}

describe('AmountFormSchema', () => {
  it('requiere monto', () => {
    const r = AmountFormSchema.safeParse({ amount: '' })
    expect(r.success).toBe(false)
  })

  it('rechaza cero y negativos', () => {
    expect(AmountFormSchema.safeParse({ amount: '0' }).success).toBe(false)
    expect(AmountFormSchema.safeParse({ amount: '-5' }).success).toBe(false)
  })

  it('rechaza texto no numérico', () => {
    // Number('abc') = NaN → positive() lo rechaza
    expect(AmountFormSchema.safeParse({ amount: 'abc' }).success).toBe(false)
  })

  it('rechaza monto sobre el máximo', () => {
    expect(AmountFormSchema.safeParse({ amount: '1000001' }).success).toBe(
      false,
    )
  })

  it('transforma string a número en el parseo', () => {
    const r = AmountFormSchema.parse({ amount: '500' })
    expect(r.amount).toBe(500)
  })
})

describe('TransactionInputSchema', () => {
  it('exige destinatario', () => {
    const msgs = issuesOf({ amount: '500' })
    expect(msgs).toContainEqual(['contactId', 'Se requiere un destinatario'])
  })

  it('acepta transacción completa', () => {
    expect(issuesOf({ amount: '500', contactId: 'contact-1' })).toEqual([])
  })

  it('combina errores de monto y destinatario', () => {
    const paths = issuesOf({ amount: '0' }).map(([p]) => p)
    expect(paths).toContain('amount')
    expect(paths).toContain('contactId')
  })
})
