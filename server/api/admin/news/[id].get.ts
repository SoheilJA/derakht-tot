import { eq } from 'drizzle-orm'
import { news } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [row] = await useDb(event).select().from(news).where(eq(news.id, id))
  if (!row) throw createError({ statusCode: 404 })
  return row
})