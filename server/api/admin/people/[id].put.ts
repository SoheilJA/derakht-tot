import { eq } from 'drizzle-orm'
import { people } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const values = await readPersonBody(event, id)
  await useDb(event).update(people).set(values).where(eq(people.id, id))
  return { ok: true }
})