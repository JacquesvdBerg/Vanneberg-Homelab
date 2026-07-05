export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const supabase = serverSupabaseClient(event)
  const today = new Date().toISOString().split('T')[0]

  await supabase
    .from('invoices')
    .update({ status: 'overdue' })
    .eq('user_id', user.id)
    .eq('status', 'sent')
    .lt('due_date', today)

  const { data, error } = await supabase
    .from('invoices')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', getRouterParam(event, 'id')!)
    .eq('user_id', user.id)
    .select('*, client:hosting_clients(*)')
    .single()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
