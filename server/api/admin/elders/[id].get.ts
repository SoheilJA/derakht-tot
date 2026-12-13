import { eq } from 'drizzle-orm'
import { elders } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [row] = await useDb(event).select().from(elders).where(eq(elders.id, id))
  if (!row) throw createError({ statusCode: 404 })
  return row
})