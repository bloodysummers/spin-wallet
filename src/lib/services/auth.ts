import { db } from '@/src/lib/db'
import { AppError } from '@/src/domain/AppError'
import { simulateLatency } from '@/src/lib/latency'

export const login = async (identifier: string) => {
  await simulateLatency()
  const user = db.user
  if (identifier !== user.email && identifier !== user.phone) {
    throw new AppError('INVALID_CREDENTIALS', 'Usuario no encontrado')
  }
  const session = {
    userId: user.id,
    name: user.name,
  }
  db.session = session
  return session
}

export const logout = async () => {
  await simulateLatency()
  db.session = null
}

export const getSession = async () => {
  await simulateLatency()
  const session = db.session
  return session
}
