import { Transaction } from '@/src/domain/Transaction'
import { TransactionResult } from '@/src/domain/TransactionResult'
import { Movement } from '@/src/domain/Movement'
import { Receipt } from '@/src/domain/Receipt'
import { AppError } from '@/src/domain/AppError'
import { db } from '@/src/lib/db'
import {
  randomOutcome,
  responseDelay,
  simulateLatency,
} from '@/src/lib/latency'
import { formatMoney } from '@/src/utils/balance'

export const validateTransaction = async (
  transaction: Transaction,
): Promise<void> => {
  if (transaction.amount <= 0) {
    throw new AppError('INVALID_AMOUNT', 'El monto debe ser mayor a cero.')
  }
  if (transaction.amount > db.balance) {
    throw new AppError(
      'INSUFFICIENT_FUNDS',
      `El monto debe ser menor a ${formatMoney(db.balance)}`,
    )
  }
  if (!db.contacts.some((c) => c.id === transaction.contactId)) {
    throw new AppError(
      'MISSING_RECIPIENT',
      'El destinatario no existe en tus contactos.',
    )
  }
}

export const executeTransaction = async (
  transaction: Transaction,
  operationId: string,
): Promise<TransactionResult> => {
  await validateTransaction(transaction)

  const existing = db.movements.find((m) => m.id === operationId)
  if (existing) {
    if (existing.status === 'completed') {
      const receipt = db.receipts.find((r) => r.id === operationId)
      if (receipt) return { outcome: 'success', receipt }
    }
    throw new AppError(
      'UNKNOWN',
      'Esta operación ya está en curso o terminó. Verifica tu saldo antes de repetir.',
    )
  }

  const outcome = await randomOutcome()

  if (outcome === 'network_error') {
    await responseDelay()
    return { outcome, retryable: true }
  }

  const timestamp = new Date().toISOString()
  const contact = db.contacts.find((c) => c.id === transaction.contactId)!

  const movement: Movement = {
    id: operationId,
    type: 'expense',
    amount: transaction.amount,
    description: `Envío a ${contact.name}`,
    contactId: contact.id,
    timestamp,
    status: 'pending',
  }
  db.movements.push(movement)

  await responseDelay()

  if (outcome === 'insufficient_funds' || outcome === 'unknown_error') {
    movement.status = 'failed'
    return { outcome }
  }

  db.balance = db.balance - transaction.amount
  movement.status = 'completed'

  const receipt: Receipt = {
    id: operationId,
    amount: transaction.amount,
    contactName: contact.name,
    timestamp,
    balanceAfter: db.balance,
  }
  db.receipts.push(receipt)

  return { outcome: 'success', receipt }
}

export const getMovementStatus = async (id: string) => {
  await simulateLatency(300, 600)
  const movement = db.movements.find((m) => m.id === id)
  if (!movement) return null
  const receipt = db.receipts.find((r) => r.id === id)
  return { status: movement.status, receipt }
}
