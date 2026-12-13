import { eq } from 'drizzle-orm'
import { contentItems } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readValidatedBody(event, contentSchema.parse)
  await useDb(event).update(contentItems).set(body).where(eq(contentItems.id, id))
  return { ok: true }
})