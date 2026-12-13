import { eq } from 'drizzle-orm'
import { messages } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  await useDb(event).delete(messages).where(eq(messages.id, id))
  return { ok: true }
})