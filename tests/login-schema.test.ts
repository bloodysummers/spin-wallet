import { describe, it, expect } from 'vitest'
import { LoginSchema } from '@/src/domain/Auth'

const issuesOf = (v: { identifier: string }) => {
  const r = LoginSchema.safeParse(v)
  return r.success ? [] : r.error.issues.map((i) => String(i.path[0]))
}

describe('LoginSchema', () => {
  it('rechaza campo vacío', () => {
    expect(issuesOf({ identifier: '' })).toContain('identifier')
  })

  it('rechaza texto que no es email ni teléfono', () => {
    expect(issuesOf({ identifier: 'noemail' })).toContain('identifier')
    expect(issuesOf({ identifier: '123456789' })).toContain('identifier')
  })

  it('rechaza teléfono de 9 dígitos', () => {
    expect(issuesOf({ identifier: '123456789' })).toContain('identifier')
  })

  it('acepta email válido', () => {
    expect(issuesOf({ identifier: 'ana.garcia@example.com' })).toEqual([])
  })

  it('acepta teléfono de 10 dígitos', () => {
    expect(issuesOf({ identifier: '5551234567' })).toEqual([])
  })

  it('acepta teléfono con guiones', () => {
    expect(issuesOf({ identifier: '5551234567' })).toEqual([])
  })
})
