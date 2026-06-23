import { taskCreateSchema } from '#shared/utils/schemas'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  let payload
  try {
    payload = taskCreateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const { data, error } = await serverSupabaseClient(event)
    .from('tasks')
    .insert({ ...payload, user_id: user.id })
    .select()
    .single()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
