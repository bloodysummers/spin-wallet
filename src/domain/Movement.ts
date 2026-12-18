import { z } from 'zod'
import { Contact } from './Contact'

export const MovementSchema = z.object({
  id: z.string(),
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  description: z.string(),
  contactId: z.string().optional(),
  timestamp: z.string(), // ISO 8601
  status: z.enum(['pending', 'completed', 'failed']),
})

export type Movement = z.infer<typeof MovementSchema>

export type MovementWithContact = Movement & {
  contact?: Contact
}
