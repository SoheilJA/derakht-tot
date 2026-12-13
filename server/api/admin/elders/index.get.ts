import { asc } from 'drizzle-orm'
import { elders } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event)
    .select({ id: elders.id, firstName: elders.firstName, lastName: elders.lastName, title: elders.title, photoId: elders.photoId })
    .from(elders)
    .orderBy(asc(elders.sortOrder), asc(elders.id))
)