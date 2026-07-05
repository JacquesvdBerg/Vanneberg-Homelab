export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const unreadOnly = query.unread === 'true'
  const limit = Math.min(Number(query.limit) || 20, 50)

  let dbQuery = serverSupabaseClient(event)
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (unreadOnly) {
    dbQuery = dbQuery.eq('read', false)
  }

  const { data, error } = await dbQuery
  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  const { count: unreadCount, error: countError } = await serverSupabaseClient(event)
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('read', false)

  if (countError) throw createError({ statusCode: 500, statusMessage: countError.message })

  return {
    notifications: data,
    unreadCount: unreadCount ?? 0,
  }
})
