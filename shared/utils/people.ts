import { z } from 'zod'

const year = z.number('سال نامعتبر است').int().min(900, 'سال باید شمسی باشد').max(1500, 'سال باید شمسی باشد').nullable()
const relation = z.number().int().positive().nullable()

export const personSchema = z.object({
  firstName: z.string().trim().min(1, 'نام را بنویسید').max(60),
  lastName: z.string().trim().min(1, 'نام خانوادگی را بنویسید').max(60),
  gender: z.enum(['m', 'f']),
  birthYear: year,
  deathYear: year,
  photoId: relation,
  shortBio: z.string().trim().max(500),
  spouseName: z.string().trim().max(120),
  fatherId: relation,
  motherId: relation
}).refine(p => !p.birthYear || !p.deathYear || p.deathYear >= p.birthYear, {
  message: 'سال وفات قبل از تولد است'
})