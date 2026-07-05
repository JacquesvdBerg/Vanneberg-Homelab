<script setup lang="ts">
import { LogOut, Sparkles, Menu } from '@lucide/vue'

const { user, signOut } = useAuth()
const { toggle } = useSidebar()
const route = useRoute()

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/': 'Dashboard',
    '/tasks': 'Tasks',
    '/notes': 'Notes',
    '/email-approvals': 'Email Approvals',
    '/hosting': 'VisionLink Hosting',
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

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})
</script>

<template>
  <header class="relative z-10 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] hub-glass px-4 sm:px-6">
    <div class="flex min-w-0 items-center gap-3">
      <button
        type="button"
        class="-ml-1 rounded-xl p-2 text-text-muted transition-all hover:bg-white/[0.05] hover:text-text-primary lg:hidden"
        aria-label="Open menu"
        @click="toggle"
      >
        <Menu :size="20" />
      </button>
      <div class="hidden sm:flex size-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
        <Sparkles :size="16" />
      </div>
      <div class="min-w-0">
        <p class="hidden text-[11px] font-medium uppercase tracking-widest text-text-muted sm:block">{{ greeting }}</p>
        <h2 class="truncate text-base font-semibold text-text-primary sm:text-lg">{{ pageTitle }}</h2>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-2">
      <NotificationPanel />

      <div class="mx-1 h-6 w-px bg-white/[0.08]" />

      <Dropdown
        :items="[{ id: 'logout', label: 'Sign out', icon: LogOut, danger: true }]"
        @select="signOut"
      >
        <div class="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-3 transition-colors hover:bg-white/[0.04]">
          <Avatar
            :name="user?.email || 'Jacques'"
            size="sm"
            status="online"
          />
          <span class="hidden text-sm text-text-secondary sm:inline max-w-36 truncate">{{ user?.email }}</span>
        </div>
      </Dropdown>
    </div>
  </header>
</template>
