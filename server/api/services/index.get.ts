export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const { data, error } = await serverSupabaseClient(event)
    .from('homelab_services')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
