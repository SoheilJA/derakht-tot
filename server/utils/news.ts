import type { H3Event } from 'h3'
import { and, eq, ne } from 'drizzle-orm'
import { news } from '../db/schema'
import { newsSchema } from '#shared/utils/news'

export async function readNewsBody(event: H3Event, id = 0) {
  const body = await readValidatedBody(event, newsSchema.parse)
  const slug = (body.slug || body.title)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')

  if (!slug) throw createError({ statusCode: 400, message: 'نشانی خبر نامعتبر است' })

  const duplicate = await useDb(event).$count(news, and(eq(news.slug, slug), ne(news.id, id)))
  if (duplicate) throw createError({ statusCode: 409, message: 'این نشانی قبلاً استفاده شده' })

  return { ...body, slug, publishedAt: body.publishedAt ?? new Date() }
}