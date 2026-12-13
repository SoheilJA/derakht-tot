import { eq } from 'drizzle-orm'
import { news } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const values = await readNewsBody(event, id)
  await useDb(event).update(news).set(values).where(eq(news.id, id))
  return { ok: true }
})