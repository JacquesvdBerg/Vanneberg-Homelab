<script setup lang="ts">
import { Bell, LogOut } from '@lucide/vue'

const { user, signOut } = useAuth()
const route = useRoute()

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/': 'Dashboard',
    '/tasks': 'Tasks',
    '/notes': 'Notes',
    '/email-approvals': 'Email Approvals',
    '/projects': 'Projects',
    '/events': 'Automation Events',
    '/services': 'Homelab Services',
  }

  for (const [path, title] of Object.entries(titles)) {
    if (path === '/' ? route.path === '/' : route.path.startsWith(path)) {
      return title
    }
  }
  return 'Vanneberg Hub'
})
</script>

<template>
  <header class="flex h-16 items-center justify-between border-b border-border bg-surface-1/80 px-6 backdrop-blur-sm">
    <div>
      <p class="text-xs uppercase tracking-wider text-text-muted">Module</p>
      <h2 class="text-lg font-semibold text-text-primary">{{ pageTitle }}</h2>
    </div>

    <div class="flex items-center gap-3">
      <button
        type="button"
        class="rounded-lg p-2 text-text-muted hover:bg-surface-3 hover:text-text-primary transition-colors"
        aria-label="Notifications"
      >
        <Bell :size="18" />
      </button>

      <Dropdown
        :items="[{ id: 'logout', label: 'Sign out', icon: LogOut, danger: true }]"
        @select="signOut"
      >
        <div class="flex items-center gap-2">
          <Avatar
            :name="user?.email || 'Jacques'"
            size="sm"
            status="online"
          />
          <span class="hidden text-sm text-text-secondary sm:inline">{{ user?.email }}</span>
        </div>
      </Dropdown>
    </div>
  </header>
</template>
