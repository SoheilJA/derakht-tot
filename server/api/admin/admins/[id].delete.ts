import { and, eq, sql } from 'drizzle-orm'
import { admins } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (id === event.context.adminId) {
    throw createError({ statusCode: 400, message: 'نمی‌توانید خودتان را حذف کنید' })
  }

  const deleted = await useDb(event)
    .delete(admins)
    .where(and(eq(admins.id, id), sql`(select count(*) from ${admins}) > 1`))
    .returning({ id: admins.id })

  if (!deleted.length) throw createError({ statusCode: 404, message: 'ادمین پیدا نشد' })
  return { ok: true }
})