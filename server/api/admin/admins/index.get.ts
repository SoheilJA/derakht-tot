import { admins } from '../../../db/schema'

export default defineEventHandler(event =>
  useDb(event)
    .select({ id: admins.id, name: admins.name, username: admins.username, createdAt: admins.createdAt })
    .from(admins)
)