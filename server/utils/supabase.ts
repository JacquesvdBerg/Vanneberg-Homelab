import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import type { Database } from '#shared/types/database'

export function serverSupabaseClient(event: H3Event) {
  const config = useRuntimeConfig(event)

  return createServerClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseKey,
    {
      cookies: {
        getAll() {
          return parseCookieHeader(getHeader(event, 'cookie') ?? '')
        },
        setAll(cookiesToSet) {
          for (const cookie of cookiesToSet) {
            appendHeader(
              event,
              'Set-Cookie',
              serializeCookieHeader(cookie.name, cookie.value, cookie.options),
            )
          }
        },
      },
    },
  )
}

export function serverSupabaseServiceRole(event: H3Event) {
  const config = useRuntimeConfig(event)

  if (!config.supabaseServiceKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'SUPABASE_SERVICE_ROLE_KEY is not configured',
    })
  }

  return createClient<Database>(
    config.public.supabaseUrl,
    config.supabaseServiceKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
