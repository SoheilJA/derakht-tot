import { contentItems } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, contentSchema.parse)
  await useDb(event).insert(contentItems).values(body)
  return { ok: true }
})