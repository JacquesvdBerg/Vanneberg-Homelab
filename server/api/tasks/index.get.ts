export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const limit = query.limit ? Number(query.limit) : undefined
  const project = query.project as string | undefined

  let dbQuery = serverSupabaseClient(event)
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (project) {
    dbQuery = dbQuery.eq('project', project)
  }
  if (limit) {
    dbQuery = dbQuery.limit(limit)
  }

  const { data, error } = await dbQuery
  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  return data
})
