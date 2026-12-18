import { Receipt } from './Receipt'

export type TransactionResult =
  | { outcome: 'success'; receipt: Receipt }
  | { outcome: 'network_error'; retryable: true }
  | { outcome: 'insufficient_funds' }
  | { outcome: 'unknown_error' }
  | { outcome: 'invalid_contact' }

export type TransactionOutcome = TransactionResult['outcome']
