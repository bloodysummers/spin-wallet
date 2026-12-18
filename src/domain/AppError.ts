import { z } from 'zod'

export class AppError extends Error {
  public readonly code: ErrorCode

  constructor(code: ErrorCode, message: string) {
    super(message)
    this.code = code
    this.name = 'AppError'
  }
}

export const ErrorCodes = [
  /* Auth errors */
  'INVALID_CREDENTIALS',
  'SESSION_EXPIRED',
  /* Transaction errors */
  'INVALID_AMOUNT',
  'INSUFFICIENT_FUNDS',
  'MISSING_RECIPIENT',
  /* Form errors */
  'INVALID_INPUT',
  /* Backend errors */
  'NETWORK_ERROR',
  'TIMEOUT',
  'UNKNOWN',
] as const

export type ErrorCode = (typeof ErrorCodes)[number]

export type ActionResponse<T = void, TForm = unknown> =
  | ({
      ok: true
    } & ([T] extends [void] ? { data?: T } : { data: T }))
  | {
      ok: false
      error: {
        code: string
        message: string
      }
      fieldErrors?: z.core.$ZodFlattenedError<TForm>['fieldErrors']
    }
