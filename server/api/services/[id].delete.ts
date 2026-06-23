export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const { error } = await serverSupabaseClient(event)
    .from('homelab_services')
    .delete()
    .eq('id', id!)
    .eq('user_id', user.id)

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return { success: true }
})
