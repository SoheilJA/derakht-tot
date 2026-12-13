import { asc } from 'drizzle-orm'
import { people } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event).select().from(people).orderBy(asc(people.lastName), asc(people.birthYear))
)