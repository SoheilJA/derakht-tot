import { news } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const values = await readNewsBody(event)
  await useDb(event).insert(news).values(values)
  return { ok: true }
})