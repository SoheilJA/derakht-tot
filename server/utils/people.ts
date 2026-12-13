import type { H3Event } from 'h3'
import { personSchema } from '#shared/utils/people'
import { people } from '../db/schema'

export async function readPersonBody(event: H3Event, id = 0) {
  const body = await readValidatedBody(event, personSchema.parse)
  const rows = await useDb(event)
    .select({ id: people.id, gender: people.gender, fatherId: people.fatherId, motherId: people.motherId })
    .from(people)
  const byId = new Map(rows.map(r => [r.id, r]))
  const fail = (message: string) => createError({ statusCode: 400, message })

  if (body.fatherId && byId.get(body.fatherId)?.gender !== 'm') throw fail('پدر انتخاب‌شده نامعتبر است')
  if (body.motherId && byId.get(body.motherId)?.gender !== 'f') throw fail('مادر انتخاب‌شده نامعتبر است')

  const queue = [body.fatherId, body.motherId]
  const seen = new Set<number>()
  while (queue.length) {
    const current = queue.pop()
    if (!current || seen.has(current)) continue
    if (current === id) throw fail('این انتخاب در نسب حلقه می‌سازد')
    seen.add(current)
    const parent = byId.get(current)
    queue.push(parent?.fatherId ?? null, parent?.motherId ?? null)
  }

  return body
}