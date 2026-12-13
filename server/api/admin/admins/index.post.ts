import { eq } from 'drizzle-orm'
import { admins } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, adminSchema.parse)
  const db = useDb(event)

  if (await db.$count(admins, eq(admins.username, body.username)) > 0) {
    throw createError({ statusCode: 409, message: 'این نام کاربری قبلاً ثبت شده' })
  }

  await db.insert(admins).values({
    name: body.name,
    username: body.username,
    passwordHash: await createPasswordHash(event, body.password)
  })
  return { ok: true }
})