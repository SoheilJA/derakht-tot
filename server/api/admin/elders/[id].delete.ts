import { eq } from 'drizzle-orm'
import { elders } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  await useDb(event).delete(elders).where(eq(elders.id, id))
  return { ok: true }
})