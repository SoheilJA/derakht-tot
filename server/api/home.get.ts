import { and, asc, desc, eq, lte } from 'drizzle-orm'
import { contentItems, elders, news } from '../db/schema'

export default defineEventHandler(async (event) => {
  const db = useDb(event)

  const [content, latestNews, elderList] = await Promise.all([
    db.select().from(contentItems)
      .orderBy(asc(contentItems.sortOrder), asc(contentItems.year), asc(contentItems.id)),
    db.select({ id: news.id, slug: news.slug, title: news.title, summary: news.summary, category: news.category, coverId: news.coverId, publishedAt: news.publishedAt })
      .from(news)
      .where(and(eq(news.isPublished, true), lte(news.publishedAt, new Date())))
      .orderBy(desc(news.publishedAt))
      .limit(4),
    db.select({ id: elders.id, slug: elders.slug, firstName: elders.firstName, lastName: elders.lastName, title: elders.title, photoId: elders.photoId })
      .from(elders)
      .orderBy(asc(elders.sortOrder), asc(elders.id))
      .limit(6)
  ])

  const of = (type: string) => content.filter(item => item.type === type)

  return {
    stats: of('stat'),
    facts: of('fact'),
    gallery: of('gallery'),
    timeline: of('timeline'),
    traditions: of('tradition'),
    news: latestNews,
    elders: elderList
  }
})