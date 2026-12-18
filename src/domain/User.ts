import { z } from 'zod'

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string(),
})

export type User = z.infer<typeof UserSchema>
