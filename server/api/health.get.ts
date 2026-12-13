import { settings } from '../db/schema'

export default defineEventHandler(async (event) => {
  const rows = await useDb(event).select().from(settings)
  return { ok: true, count: rows.length }
})