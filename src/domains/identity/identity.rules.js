import { z } from 'zod'

export const signupRules = z.object({
  name: z.string().min(2, 'Name must contain at least 2 characters'),
  email: z.string().email('Provide a valid email address'),
  password: z.string().min(6, 'Password needs at least 6 characters'),
  role: z.enum(['VIEWER', 'ANALYST', 'ADMIN']).optional(),
})

export const signinRules = z.object({
  email: z.string().email('Provide a valid email address'),
  password: z.string().min(1, 'Password cannot be empty'),
})
