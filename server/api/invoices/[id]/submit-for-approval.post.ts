import type { HostingClient, Invoice } from '#shared/types/database'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const supabase = getAuthorizedSupabase(event)

  const result = await submitInvoiceForApproval(supabase, user.id, id!)

  if (result.skipped) {
    throw createError({ statusCode: 409, statusMessage: 'Invoice already submitted for approval' })
  }

  return result
})
