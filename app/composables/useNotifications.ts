import type { Notification } from '#shared/types/database'

export function useNotifications() {
  const { data, refresh, pending } = useFetch<{
    notifications: Notification[]
    unreadCount: number
  }>('/api/notifications', {
    key: 'notifications',
    lazy: true,
    server: false,
  })

  const unreadCount = computed(() => data.value?.unreadCount ?? 0)
  const notifications = computed(() => data.value?.notifications ?? [])

  async function markRead(id: string) {
    await $fetch(`/api/notifications/${id}`, { method: 'PATCH', body: { read: true } })
    await refresh()
  }

  async function markAllRead() {
    await $fetch('/api/notifications/mark-all-read', { method: 'POST' })
    await refresh()
  }

  let pollTimer: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    refresh()
    pollTimer = setInterval(() => refresh(), 60_000)
  })

  onUnmounted(() => {
    if (pollTimer) clearInterval(pollTimer)
  })

  return {
    notifications,
    unreadCount,
    pending,
    refresh,
    markRead,
    markAllRead,
  }
}
