import { eq } from 'drizzle-orm'
import { media } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  await useDb(event).delete(media).where(eq(media.id, id))
  return { ok: true }
})