import { asc, eq } from 'drizzle-orm'
import { elders, people } from '../db/schema'

export default defineEventHandler(async (event) => {
  return await useDb(event)
    .select({
      id: people.id,
      firstName: people.firstName,
      lastName: people.lastName,
      gender: people.gender,
      birthYear: people.birthYear,
      deathYear: people.deathYear,
      photoId: people.photoId,
      shortBio: people.shortBio,
      fatherId: people.fatherId,
      motherId: people.motherId,
      spouseName: people.spouseName,
      elderSlug: elders.slug
    })
    .from(people)
    .leftJoin(elders, eq(elders.personId, people.id))
    .orderBy(asc(people.birthYear), asc(people.id))
})