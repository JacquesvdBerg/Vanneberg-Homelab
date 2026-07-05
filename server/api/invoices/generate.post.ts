import { invoiceGenerateSchema } from '#shared/utils/schemas'
import type { HostingClient, Invoice } from '#shared/types/database'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event).catch(() => ({}))

  let payload
  try {
    payload = invoiceGenerateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const period = payload.period ?? currentBillingPeriod()
  const supabase = serverSupabaseClient(event)

  let clientsQuery = supabase
    .from('hosting_clients')
    .select('*')
    .eq('user_id', user.id)

  if (payload.client_id) {
    clientsQuery = clientsQuery.eq('id', payload.client_id)
  }
  else {
    clientsQuery = clientsQuery.eq('active', true)
  }

  const { data: clients, error: clientsError } = await clientsQuery

  if (clientsError) throw createError({ statusCode: 500, statusMessage: clientsError.message })

  const { data: existing, error: existingError } = await supabase
    .from('invoices')
    .select('client_id')
    .eq('user_id', user.id)
    .eq('period', period)

  if (existingError) throw createError({ statusCode: 500, statusMessage: existingError.message })

  const existingClientIds = new Set((existing ?? []).map(row => row.client_id))
  const toCreate = ((clients ?? []) as HostingClient[]).filter(c => !existingClientIds.has(c.id))

  if (!toCreate.length) {
    const message = payload.client_id
      ? 'This client already has an invoice for this period'
      : 'All active clients already have invoices for this period'
    return { period, created: [], skipped: (clients ?? []).length, message, count: 0 }
  }

  const rows = toCreate.map(client => ({
    user_id: user.id,
    client_id: client.id,
    period,
    amount: client.monthly_amount,
    status: 'draft' as const,
    due_date: dueDateForPeriod(period, client.billing_day),
  }))

  const { data: created, error: insertError } = await supabase
    .from('invoices')
    .insert(rows)
    .select('*, client:hosting_clients(*)')

  if (insertError) throw createError({ statusCode: 500, statusMessage: insertError.message })

  return {
    period,
    created: created as Invoice[],
    skipped: existingClientIds.size,
    count: created?.length ?? 0,
  }
})
