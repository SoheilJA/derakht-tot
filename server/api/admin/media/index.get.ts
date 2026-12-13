import { desc } from 'drizzle-orm'
import { media } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event)
    .select({ id: media.id, width: media.width, height: media.height, size: media.size, alt: media.alt })
    .from(media)
    .orderBy(desc(media.id))
)