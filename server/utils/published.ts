import { and, eq, lte } from 'drizzle-orm'
import { news } from '../db/schema'

export const isLive = () => and(eq(news.isPublished, true), lte(news.publishedAt, new Date()))