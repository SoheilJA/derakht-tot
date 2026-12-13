import { eq } from 'drizzle-orm'
import { people } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  await useDb(event).delete(people).where(eq(people.id, id))
  return { ok: true }
})