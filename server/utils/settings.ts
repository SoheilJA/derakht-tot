import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { defaultSettings } from '#shared/utils/settings'
import { settings } from '../db/schema'

export async function getSettings(event: H3Event): Promise<Record<string, string>> {
  const [row] = await useDb(event).select().from(settings).where(eq(settings.key, 'site'))
  return { ...defaultSettings, ...(row?.value as Record<string, string> | undefined) }
}