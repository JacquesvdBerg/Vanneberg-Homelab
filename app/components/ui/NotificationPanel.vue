<script setup lang="ts">
import { Bell, CheckCheck } from '@lucide/vue'
import type { Notification } from '#shared/types/database'

const { notifications, unreadCount, pending, markRead, markAllRead } = useNotifications()

const open = ref(false)
const panelRef = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

function onClickOutside(event: MouseEvent) {
  if (panelRef.value && !panelRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

async function openNotification(notification: Notification) {
  if (!notification.read) {
    await markRead(notification.id)
  }
  open.value = false
  if (notification.href) {
    await navigateTo(notification.href)
  }
}

function formatWhen(createdAt: string) {
  const date = new Date(createdAt)
  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60_000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))
</script>

<template>
  <div ref="panelRef" class="relative">
    <button
      type="button"
      class="relative rounded-xl p-2.5 text-text-muted transition-all hover:bg-white/[0.05] hover:text-text-primary"
      aria-label="Notifications"
      @click.stop="toggle"
    >
      <Bell :size="18" />
      <span
        v-if="unreadCount > 0"
        class="absolute right-1.5 top-1.5 flex min-w-[1.125rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white shadow-[0_0_6px_2px] shadow-accent/60"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open"
        class="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-xl border border-white/[0.08] hub-glass-strong shadow-lg"
      >
        <div class="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <h3 class="text-sm font-semibold text-text-primary">Notifications</h3>
          <button
            v-if="unreadCount > 0"
            type="button"
            class="inline-flex items-center gap-1 text-xs text-accent hover:underline"
            @click="markAllRead"
          >
            <CheckCheck :size="14" />
            Mark all read
          </button>
        </div>

        <div v-if="pending" class="px-4 py-6 text-sm text-text-muted">Loading…</div>
        <div v-else-if="notifications.length" class="max-h-96 overflow-y-auto">
          <button
            v-for="notification in notifications"
            :key="notification.id"
            type="button"
            :class="cn(
              'flex w-full flex-col gap-1 border-b border-white/[0.04] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-white/[0.04]',
              !notification.read && 'bg-accent/[0.04]',
            )"
            @click="openNotification(notification)"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="text-sm font-medium text-text-primary">{{ notification.title }}</p>
              <span v-if="!notification.read" class="mt-1 size-2 shrink-0 rounded-full bg-accent" />
            </div>
            <p v-if="notification.message" class="text-xs leading-relaxed text-text-muted">
              {{ notification.message }}
            </p>
            <p class="text-[11px] text-text-muted">{{ formatWhen(notification.created_at) }}</p>
          </button>
        </div>
        <div v-else class="px-4 py-8 text-center text-sm text-text-muted">
          No notifications yet
        </div>
      </div>
    </Transition>
  </div>
</template>
