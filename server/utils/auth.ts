import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { admins } from '../db/schema'

export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event)
  const [admin] = await useDb(event).select().from(admins).where(eq(admins.id, user.id))

  if (!admin || admin.sessionVersion !== user.v) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, message: 'دوباره وارد شوید' })
  }
  return admin
}