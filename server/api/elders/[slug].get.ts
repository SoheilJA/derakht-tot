import { eq } from 'drizzle-orm'
import { elders } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug', { decode: true }) ?? ''
  const [item] = await useDb(event).select().from(elders).where(eq(elders.slug, slug))
  if (!item) throw createError({ statusCode: 404 })
  return item
})