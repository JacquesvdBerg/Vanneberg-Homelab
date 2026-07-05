export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const period = query.period as string | undefined
  const clientId = query.client_id as string | undefined

  let dbQuery = serverSupabaseClient(event)
    .from('invoices')
    .select('*, client:hosting_clients(*)')
    .eq('user_id', user.id)
    .order('period', { ascending: false })
    .order('created_at', { ascending: false })

  if (period) {
    dbQuery = dbQuery.eq('period', period)
  }

  if (clientId) {
    dbQuery = dbQuery.eq('client_id', clientId)
  }

  const { data, error } = await dbQuery
  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
