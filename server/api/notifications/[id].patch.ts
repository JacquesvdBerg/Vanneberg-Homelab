import { notificationUpdateSchema } from '#shared/utils/schemas'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  let payload
  try {
    payload = notificationUpdateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const { data, error } = await serverSupabaseClient(event)
    .from('notifications')
    .update({ read: payload.read })
    .eq('id', id!)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw createError({
      statusCode: error.code === 'PGRST116' ? 404 : 500,
      statusMessage: error.message,
    })
  }

  return data
})
