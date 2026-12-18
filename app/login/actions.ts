'use server'

import { ActionResponse, AppError } from '@/src/domain/AppError'
import { LoginCredentials, LoginSchema } from '@/src/domain/Auth'
import { login, logout } from '@/src/lib/services/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ZodError, z } from 'zod'

export async function loginAction({
  identifier,
}: LoginCredentials): Promise<ActionResponse<void>> {
  try {
    const parsed = LoginSchema.parse({ identifier })
    const data = await login(parsed.identifier)
    const cookiesStore = await cookies()
    cookiesStore.set('spin_session', data?.userId, {
      httpOnly: true,
      path: '/',
    })
    return {
      ok: true,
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

export async function logoutAction() {
  const cookiesStore = await cookies()
  logout()
  cookiesStore.delete('spin_session')
  redirect('/')
}
