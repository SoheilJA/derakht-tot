import { and, eq } from 'drizzle-orm'
import { news } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug', { decode: true }) ?? ''
  const [item] = await useDb(event).select().from(news).where(and(isLive(), eq(news.slug, slug)))
  if (!item) throw createError({ statusCode: 404 })
  return item
})