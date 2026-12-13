import { eq } from 'drizzle-orm'
import { news } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  await useDb(event).delete(news).where(eq(news.id, id))
  return { ok: true }
})