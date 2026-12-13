import { z } from 'zod'

const text = (max: number) => z.string().trim().max(max)
const required = (max: number, message: string) => text(max).min(1, message)
const year = z.number('سال نامعتبر است').int().min(900, 'سال باید شمسی باشد').max(1500, 'سال باید شمسی باشد').nullable()
const id = z.number().int().positive().nullable()

export const elderSchema = z.object({
  firstName: required(60, 'نام را بنویسید'),
  lastName: required(60, 'نام خانوادگی را بنویسید'),
  slug: text(150),
  title: required(120, 'لقب یا جایگاه را بنویسید'),
  birthYear: year,
  deathYear: year,
  birthplace: text(100),
  profession: text(100),
  category: text(60),
  photoId: id,
  bioHtml: z.string().max(90_000),
  achievements: z.array(z.object({ title: required(120, 'عنوان دستاورد خالی است'), description: text(600) })).max(30),
  quotes: z.array(required(500, 'نقل‌قول خالی است')).max(30),
  gallery: z.array(z.number().int().positive()).max(30),
  relatives: z.array(z.object({ personId: id, name: required(120, 'نام خویشاوند خالی است'), relation: required(60, 'نسبت را بنویسید') })).max(30),
  personId: id,
  sortOrder: z.number().int()
})