import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '#shared/types/database'

export function useSupabase() {
  const config = useRuntimeConfig()

  const client = createBrowserClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseKey,
  )

  return client
}
