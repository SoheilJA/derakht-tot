import { eq } from 'drizzle-orm'
import { admins } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? 'local'
  const { success } = await event.context.cloudflare.env.LOGIN_LIMIT.limit({ key: ip })
  if (!success) throw createError({ statusCode: 429, message: 'کمی بعد دوباره تلاش کنید' })

  const body = await readValidatedBody(event, loginSchema.parse)
  const [admin] = await useDb(event).select().from(admins).where(eq(admins.username, body.username))

  // برای نام کاربری ناموجود هم هش محاسبه می‌شود
  const valid = await checkPassword(event, admin?.passwordHash ?? 'AAAAAAAAAAAAAAAAAAAAAA==:', body.password)
  if (!admin || !valid) throw createError({ statusCode: 401, message: 'نام کاربری یا رمز اشتباه است' })

  await setUserSession(event, {
    user: { id: admin.id, name: admin.name, username: admin.username, v: admin.sessionVersion }
  })
  return { ok: true }
})