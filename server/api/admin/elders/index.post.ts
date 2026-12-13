import { elders } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const values = await readElderBody(event)
  await useDb(event).insert(elders).values(values)
  return { ok: true }
})