import { desc } from 'drizzle-orm'
import { news } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event)
    .select({ id: news.id, title: news.title, isPublished: news.isPublished, publishedAt: news.publishedAt })
    .from(news)
    .orderBy(desc(news.publishedAt))
)