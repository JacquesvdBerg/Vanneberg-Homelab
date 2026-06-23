import type { H3Event } from 'h3'
import type { User } from '@supabase/supabase-js'

export async function requireAuth(event: H3Event): Promise<User> {
  const config = useRuntimeConfig(event)
  const apiKey = getHeader(event, 'x-api-key')

  if (apiKey && config.n8nApiKey && apiKey === config.n8nApiKey) {
    const supabase = serverSupabaseServiceRole(event)
    const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 })

    if (error || !data.users.length) {
      throw createError({ statusCode: 401, statusMessage: 'No users available for API key auth' })
    }

    return data.users[0]
  }

  const supabase = serverSupabaseClient(event)
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  return user
}

export function handleZodError(error: unknown) {
  if (error && typeof error === 'object' && 'issues' in error) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Validation failed',
      data: error,
    })
  }
  throw error
}
