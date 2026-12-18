import { z } from 'zod'

export const TransactionSchema = z.object({
  amount: z.number().positive(),
  contactId: z.string().optional(),
})

export type Transaction = z.infer<typeof TransactionSchema>

export const BaseTransactionInputSchema = z.object({
  amount: z
    .string()
    .min(1, 'El monto es requerido')
    .transform((v) => Number(v))
    .pipe(
      z
        .number()
        .positive('El monto debe ser mayor a cero')
        .lte(1_000_000, 'El monto excede el máximo permitido'),
    ),
  contactId: z.string().optional(),
})

export const TransactionInputSchema = BaseTransactionInputSchema.refine(
  (data) => data.contactId !== undefined,
  {
    message: 'Se requiere un destinatario',
    path: ['contactId'],
  },
)

export type TransactionInput = z.input<typeof TransactionInputSchema>

export const AmountFormSchema = BaseTransactionInputSchema.pick({
  amount: true,
})

export type AmountFormInput = z.input<typeof AmountFormSchema>
