export default defineEventHandler(async (event) => {
  if (!getRequestURL(event).pathname.startsWith('/api/admin')) return
  event.context.adminId = (await requireAdmin(event)).id
})