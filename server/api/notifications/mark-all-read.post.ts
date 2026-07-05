export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const { data, error } = await serverSupabaseClient(event)
    .from('notifications')
    .update({ read: true })
    .eq('user_id', user.id)
    .eq('read', false)
    .select('id')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  return { updated: data?.length ?? 0 }
})
