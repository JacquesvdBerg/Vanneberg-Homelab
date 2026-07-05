import type { H3Event } from 'h3'
import type { HomelabService } from '#shared/types/database'
import type { HomelabSshConfig } from '../../utils/homelabHealth'

function resolveSshConfig(event: H3Event): HomelabSshConfig | null {
  const config = useRuntimeConfig(event)
  const host = config.homelabSshHost?.trim()
  const username = config.homelabSshUser?.trim()
  const privateKey = config.homelabSshPrivateKey?.replace(/\\n/g, '\n').trim()

  if (!host || !username || !privateKey) return null

  return {
    host,
    port: Number(config.homelabSshPort || 22),
    username,
    privateKey,
  }
}

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const supabase = serverSupabaseClient(event)

  const { data: services, error } = await supabase
    .from('homelab_services')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })

  const health = await checkHomelabHealth(
    resolveSshConfig(event),
    (services ?? []) as HomelabService[],
  )

  if (health.configured && health.sshReachable && health.services.length) {
    await Promise.all(health.services.map(service =>
      supabase
        .from('homelab_services')
        .update({ status: service.status })
        .eq('id', service.id)
        .eq('user_id', user.id),
    ))
  }

  return health
})
