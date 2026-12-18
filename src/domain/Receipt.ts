import { z } from 'zod'

export const ReceiptSchema = z.object({
  id: z.string(),
  amount: z.number().positive(),
  contactName: z.string(),
  timestamp: z.string(), // ISO 8601
  balanceAfter: z.number(),
})

export type Receipt = z.infer<typeof ReceiptSchema>
