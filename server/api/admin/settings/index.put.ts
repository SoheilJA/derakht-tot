import { defaultSettings, settingsSchema } from '#shared/utils/settings'
import { settings } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, settingsSchema.parse)
  const value = Object.fromEntries(Object.keys(defaultSettings).map(key => [key, body[key] ?? '']))

  await useDb(event)
    .insert(settings)
    .values({ key: 'site', value })
    .onConflictDoUpdate({ target: settings.key, set: { value } })
  return { ok: true }
})