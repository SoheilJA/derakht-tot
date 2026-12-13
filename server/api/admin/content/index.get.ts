import { asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { contentItems } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const { type } = await getValidatedQuery(event, z.object({ type: contentSchema.shape.type }).parse)

  return useDb(event)
    .select()
    .from(contentItems)
    .where(eq(contentItems.type, type))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.year), asc(contentItems.id))
})