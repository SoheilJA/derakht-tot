import { z } from 'zod'

const username = z.string().trim().toLowerCase()

export const loginSchema = z.object({
  username: username.min(1).max(32),
  password: z.string().min(1).max(128)
})

export const adminSchema = z.object({
  name: z.string().trim().min(2, 'نام کوتاه است').max(60),
  username: username.regex(/^[a-z0-9_.-]{3,32}$/, 'نام کاربری: ۳ تا ۳۲ حرف انگلیسی یا عدد'),
  password: z.string().min(10, 'رمز حداقل ۱۰ کاراکتر').max(128)
})