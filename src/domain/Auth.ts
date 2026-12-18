import { z } from 'zod'

const isEmail = (v: string) => z.email().safeParse(v).success
const isPhone = (v: string) => /^[\d\s-]{10,}$/.test(v)

export const LoginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Campo requerido')
    .superRefine((v, ctx) => {
      if (!isEmail(v) && !isPhone(v)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Introduce un correo o teléfono válido.',
        })
      }
    }),
})

export type LoginCredentials = z.infer<typeof LoginSchema>

export const SessionSchema = z.object({
  userId: z.string(),
  name: z.string(),
})

export type Session = z.infer<typeof SessionSchema>
