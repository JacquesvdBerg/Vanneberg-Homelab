export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const { data, error } = await serverSupabaseClient(event)
    .from('hosting_clients')
    .select('*')
    .eq('id', id!)
    .eq('user_id', user.id)
    .single()

  if (error) {
    throw createError({
      statusCode: error.code === 'PGRST116' ? 404 : 500,
      statusMessage: error.message,
    })
  }

  return data
})
