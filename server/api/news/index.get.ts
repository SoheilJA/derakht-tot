import { and, desc, eq } from 'drizzle-orm'
import { news } from '../../db/schema'

const PER_PAGE = 9

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Math.max(1, Math.trunc(Number(query.page)) || 1)
  const category = typeof query.category === 'string' ? query.category : ''
  const where = category ? and(isLive(), eq(news.category, category)) : isLive()
  const db = useDb(event)

  const [items, total, categories] = await Promise.all([
    db.select({ id: news.id, slug: news.slug, title: news.title, summary: news.summary, category: news.category, coverId: news.coverId, publishedAt: news.publishedAt })
      .from(news).where(where).orderBy(desc(news.publishedAt)).limit(PER_PAGE).offset((page - 1) * PER_PAGE),
    db.$count(news, where),
    db.selectDistinct({ name: news.category }).from(news).where(isLive())
  ])

  return { items, pages: Math.max(1, Math.ceil(total / PER_PAGE)), categories: categories.map(c => c.name) }
})