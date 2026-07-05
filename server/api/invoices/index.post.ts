import { invoiceCreateSchema } from '#shared/utils/schemas'
import type { HostingClient } from '#shared/types/database'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  let payload
  try {
    payload = invoiceCreateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const supabase = serverSupabaseClient(event)

  const { data: client, error: clientError } = await supabase
    .from('hosting_clients')
    .select('*')
    .eq('id', payload.client_id)
    .eq('user_id', user.id)
    .single()

  if (clientError || !client) {
    throw createError({ statusCode: 404, statusMessage: 'Hosting client not found' })
  }

  const hostingClient = client as HostingClient
  const amount = payload.amount ?? hostingClient.monthly_amount
  const due_date = payload.due_date ?? dueDateForPeriod(payload.period, hostingClient.billing_day)

  const { data, error } = await supabase
    .from('invoices')
    .insert({
      client_id: payload.client_id,
      period: payload.period,
      amount,
      status: payload.status ?? 'draft',
      due_date,
      notes: payload.notes ?? null,
      user_id: user.id,
    })
    .select('*, client:hosting_clients(*)')
    .single()

  if (error) {
    if (error.code === '23505') {
      throw createError({ statusCode: 409, statusMessage: 'Invoice already exists for this client and period' })
    }
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  return data
})
