export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const { data, error } = await serverSupabaseClient(event)
    .from('notes')
    .select('*')
    .eq('user_id', user.id)
    .order('pinned', { ascending: false })
    .order('updated_at', { ascending: false })

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
