import { invoiceUpdateSchema } from '#shared/utils/schemas'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  let payload
  try {
    payload = invoiceUpdateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const updates = { ...payload }
  if (payload.status === 'paid' && !payload.paid_at) {
    updates.paid_at = new Date().toISOString()
  }
  if (payload.status === 'sent' && !payload.sent_at) {
    updates.sent_at = new Date().toISOString()
  }

  const { data, error } = await serverSupabaseClient(event)
    .from('invoices')
    .update(updates)
    .eq('id', id!)
    .eq('user_id', user.id)
    .select('*, client:hosting_clients(*)')
    .single()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
