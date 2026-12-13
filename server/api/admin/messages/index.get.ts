import { desc } from 'drizzle-orm'
import { messages } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event).select().from(messages).orderBy(desc(messages.id)).limit(200)
)