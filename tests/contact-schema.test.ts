import { describe, it, expect } from 'vitest'
import { ContactFormSchema } from '@/src/domain/Contact'

const base = { name: '', email: '', phone: '', isFavorite: false }

function issuesOf(v: typeof base) {
  const r = ContactFormSchema.safeParse(v)
  return r.success
    ? []
    : r.error.issues.map((i) => [String(i.path[0]), i.message])
}

describe('ContactFormSchema', () => {
  it('rechaza form vacío con error en los tres campos', () => {
    const msgs = issuesOf(base)
    expect(msgs).toContainEqual(['name', 'Campo requerido'])
    expect(msgs).toContainEqual(['email', 'Campo requerido'])
    expect(msgs).toContainEqual(['phone', 'Campo requerido'])
  })

  it('rechaza form con sólo nombre (email y teléfono obligatorios)', () => {
    const msgs = issuesOf({ ...base, name: 'Luis' })
    const paths = msgs.map(([p]) => p)
    expect(paths).toContain('email')
    expect(paths).toContain('phone')
    expect(msgs).toContainEqual(['email', 'Campo requerido'])
    expect(msgs).toContainEqual(['phone', 'Campo requerido'])
  })

  it('un campo vacío reporta un solo mensaje', () => {
    const emailMsgs = issuesOf({ ...base, name: 'Luis' }).filter(
      ([p]) => p === 'email',
    )
    expect(emailMsgs.length).toBe(1)
    expect(emailMsgs[0][1]).toBe('Campo requerido')
  })

  it('rechaza email y teléfono con estructura inválida', () => {
    const msgs = issuesOf({
      ...base,
      name: 'Luis',
      email: 'noemail',
      phone: '123',
    })
    expect(msgs).toContainEqual(['email', 'Email inválido'])
    expect(msgs).toContainEqual(['phone', 'Debe ser 10 dígitos'])
  })

  it('acepta datos válidos', () => {
    expect(
      issuesOf({
        ...base,
        name: 'Luis',
        email: 'a@b.com',
        phone: '1234567890',
      }),
    ).toEqual([])
  })
})
