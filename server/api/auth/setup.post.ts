import { z } from 'zod'
import { admins } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, adminSchema.extend({ token: z.string() }).parse)
  const { setupToken } = useRuntimeConfig(event)
  const db = useDb(event)

  if (!setupToken || body.token !== setupToken || await db.$count(admins) > 0) {
    throw createError({ statusCode: 403, message: 'غیرمجاز' })
  }

  await db.insert(admins).values({
    name: body.name,
    username: body.username,
    passwordHash: await createPasswordHash(event, body.password)
  })
  return { ok: true }
})