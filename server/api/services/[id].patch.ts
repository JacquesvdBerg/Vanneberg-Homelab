import { homelabServiceUpdateSchema } from '#shared/utils/schemas'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  let payload
  try {
    payload = homelabServiceUpdateSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const { data, error } = await serverSupabaseClient(event)
    .from('homelab_services')
    .update(payload)
    .eq('id', id!)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data
})
