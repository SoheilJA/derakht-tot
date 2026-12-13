import { eq } from 'drizzle-orm'
import { elders } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const values = await readElderBody(event, id)
  await useDb(event).update(elders).set(values).where(eq(elders.id, id))
  return { ok: true }
})