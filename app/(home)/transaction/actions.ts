'use server'

import { z, ZodError } from 'zod'
import { ActionResponse, AppError } from '@/src/domain/AppError'
import {
  Contact,
  ContactFormFields,
  ContactFormSchema,
} from '@/src/domain/Contact'
import {
  TransactionInput,
  TransactionInputSchema,
} from '@/src/domain/Transaction'
import { TransactionResult } from '@/src/domain/TransactionResult'
import { createContact } from '@/src/lib/services/contacts'
import { executeTransaction } from '@/src/lib/services/transactions'

export async function createContactAction(
  fields: ContactFormFields,
): Promise<ActionResponse<Contact, ContactFormFields>> {
  try {
    const parsed = ContactFormSchema.parse(fields)
    console.log({ fields, parsed })
    const data = await createContact(parsed)
    return {
      ok: true,
      data,
    }
  } catch (error) {
    if (error instanceof AppError) {
      return {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
        },
      }
    }
    if (error instanceof ZodError) {
      return {
        ok: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'Los datos son incorrectos.',
        },
        fieldErrors: z.flattenError(error).fieldErrors,
      }
    }
    return {
      ok: false,
      error: {
        code: 'UNKNOWN',
        message: 'Error inesperado.',
      },
    }
  }
}

export async function executeTransactionAction(
  transaction: TransactionInput,
  operationId: string,
): Promise<ActionResponse<TransactionResult>> {
  try {
    const parsed = TransactionInputSchema.parse(transaction)
    const result = await executeTransaction(parsed, operationId)
    return {
      ok: true,
      data: result,
    }
  } catch (error) {
    if (error instanceof AppError) {
      return {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
        },
      }
    }
    if (error instanceof ZodError) {
      return {
        ok: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'Los datos son incorrectos.',
        },
        fieldErrors: z.flattenError(error).fieldErrors,
      }
    }
    return {
      ok: false,
      error: {
        code: 'UNKNOWN',
        message: 'Error inesperado.',
      },
    }
  }
}
