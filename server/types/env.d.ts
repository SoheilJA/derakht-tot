import type { D1Database, RateLimit } from '@cloudflare/workers-types'

declare module 'h3' {
  interface H3EventContext {
    cloudflare: { env: { DB: D1Database, LOGIN_LIMIT: RateLimit } }
    adminId?: number
  }
}