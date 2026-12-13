import type { H3Event } from 'h3'
import { and, eq, ne } from 'drizzle-orm'
import { elderSchema } from '#shared/utils/elders'
import { elders } from '../db/schema'

export async function readElderBody(event: H3Event, id = 0) {
  const body = await readValidatedBody(event, elderSchema.parse)
  const slug = (body.slug || `${body.firstName} ${body.lastName}`)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')

  if (!slug) throw createError({ statusCode: 400, message: 'نشانی نامعتبر است' })

  const duplicate = await useDb(event).$count(elders, and(eq(elders.slug, slug), ne(elders.id, id)))
  if (duplicate) throw createError({ statusCode: 409, message: 'این نشانی قبلاً استفاده شده' })

  return { ...body, slug }
}