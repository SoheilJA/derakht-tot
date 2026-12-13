import { contactSchema } from '#shared/utils/messages'
import { messages } from '../db/schema'

export default defineEventHandler(async (event) => {
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? 'local'
  const { success } = await event.context.cloudflare.env.LOGIN_LIMIT.limit({ key: `contact:${ip}` })
  if (!success) throw createError({ statusCode: 429, message: 'کمی بعد دوباره تلاش کنید' })

  const { website, ...values } = await readValidatedBody(event, contactSchema.parse)
  if (!website) await useDb(event).insert(messages).values(values)
  return { ok: true }
})