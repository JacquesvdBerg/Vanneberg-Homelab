import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Notification, NotificationType } from '#shared/types/database'

interface CreateNotificationInput {
  userId: string
  type: NotificationType
  title: string
  message?: string | null
  href?: string | null
  metadata?: Record<string, unknown>
  dedupeKey?: string
}

export async function createNotification(
  supabase: SupabaseClient<Database>,
  input: CreateNotificationInput,
): Promise<Notification | null> {
  if (input.dedupeKey) {
    const { data: existing } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', input.userId)
      .eq('read', false)
      .contains('metadata', { dedupe_key: input.dedupeKey })
      .maybeSingle()

    if (existing) return null
  }

  const metadata = {
    ...(input.metadata ?? {}),
    ...(input.dedupeKey ? { dedupe_key: input.dedupeKey } : {}),
  }

  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: input.userId,
      type: input.type,
      title: input.title,
      message: input.message ?? null,
      href: input.href ?? null,
      metadata,
    })
    .select()
    .single()

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data as Notification
}

export async function logAutomationEvent(
  supabase: SupabaseClient<Database>,
  userId: string,
  title: string,
  message: string,
  metadata: Record<string, unknown>,
) {
  await supabase.from('automation_events').insert({
    user_id: userId,
    source: 'billing',
    type: 'billing_cycle',
    title,
    message,
    metadata,
  })
}
