import { z } from 'zod'

const isEmail = (v: string) => z.email().safeParse(v).success

export const ContactSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().optional(),
  email: z.string().optional(),
  isFavorite: z.boolean(),
})

export type Contact = z.infer<typeof ContactSchema>

// El formulario exige ambos campos para que sus validaciones se
// muestren completas en el front. El teléfono se guarda como string
// numérico de exactamente 10 dígitos.
export const ContactFormSchema = z.object({
  name: z.string().trim().min(1, 'Campo requerido'),
  // superRefine reporta un solo mensaje por campo: requerido o inválido.
  email: z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      if (v === '') ctx.addIssue({ code: 'custom', message: 'Campo requerido' })
      else if (!isEmail(v))
        ctx.addIssue({ code: 'custom', message: 'Email inválido' })
    }),
  phone: z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      if (v === '') ctx.addIssue({ code: 'custom', message: 'Campo requerido' })
      else if (!/^\d{10}$/.test(v))
        ctx.addIssue({ code: 'custom', message: 'Debe ser 10 dígitos' })
    }),
  isFavorite: z.boolean(),
})

export type ContactFormFields = z.input<typeof ContactFormSchema>

// Valor parseado (campos requeridos, normalizados con trim).
export type ContactFormOutput = z.output<typeof ContactFormSchema>
