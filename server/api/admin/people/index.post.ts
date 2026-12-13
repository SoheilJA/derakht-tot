import { people } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const values = await readPersonBody(event)
  await useDb(event).insert(people).values(values)
  return { ok: true }
})