import { Movement } from '@/src/domain/Movement'
import { db } from '../db'
import { simulateLatency } from '../latency'

export const getBalance = async () => {
  await simulateLatency()
  return db.balance
}

export const getMovements = async () => {
  await simulateLatency()
  const movements = db.movements.filter((m) => m.status !== 'failed')
  const contacts = db.contacts
  return movements.map((m) => ({
    ...m,
    contact: contacts.find((c) => c.id === m.contactId),
  }))
}

export const addMovement = async (movement: Movement) => {
  await simulateLatency()
  db.movements.push(movement)
}
