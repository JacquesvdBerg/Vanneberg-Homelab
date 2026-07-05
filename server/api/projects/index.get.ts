export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const { data, error } = await serverSupabaseClient(event)
    .from('projects')
    .select('*')
    .order('name')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
