import { z } from 'zod'

const toEnDigits = (value: unknown) => typeof value === 'string'
  ? value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[\s-]/g, '')
  : value

export const contactSchema = z.object({
  name: z.string().trim().min(3, 'نام باید حداقل ۳ حرف باشد').max(80),
  phone: z.preprocess(toEnDigits, z.string().regex(/^(\+98|0098|0)?9\d{9}$/, 'شماره موبایل معتبر وارد کنید')),
  message: z.string().trim().min(10, 'پیام باید حداقل ۱۰ حرف باشد').max(1000),
  website: z.string().max(200).default('')
})

export const messageStatuses = [
  { label: 'جدید', value: 'new' },
  { label: 'خوانده‌شده', value: 'read' },
  { label: 'پاسخ داده‌شده', value: 'answered' }
]