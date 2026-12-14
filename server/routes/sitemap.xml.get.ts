import { desc } from 'drizzle-orm'
import { elders, news } from '../db/schema'

export default defineEventHandler(async (event) => {
  const { origin } = getRequestURL(event)
  const db = useDb(event)

  const [newsRows, elderRows] = await Promise.all([
    db.select({ slug: news.slug, date: news.publishedAt }).from(news).where(isLive()).orderBy(desc(news.publishedAt)),
    db.select({ slug: elders.slug }).from(elders)
  ])

  const entry = (path: string, date?: Date | null) =>
    `<url><loc>${origin}${path}</loc>${date ? `<lastmod>${date.toISOString()}</lastmod>` : ''}</url>`

  const urls = [
    ...['/', '/news', '/elders', '/family-tree'].map(path => entry(path)),
    ...newsRows.map(n => entry(`/news/${encodeURIComponent(n.slug)}`, n.date)),
    ...elderRows.map(e => entry(`/elders/${encodeURIComponent(e.slug)}`))
  ]

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`
})