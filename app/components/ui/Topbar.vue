<script setup lang="ts">
import { Bell, LogOut, Sparkles } from '@lucide/vue'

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

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})
</script>

<template>
  <header class="relative z-10 flex h-16 items-center justify-between border-b border-white/[0.06] hub-glass px-6">
    <div class="flex items-center gap-3">
      <div class="hidden sm:flex size-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
        <Sparkles :size="16" />
      </div>
      <div>
        <p class="text-[11px] font-medium uppercase tracking-widest text-text-muted">{{ greeting }}</p>
        <h2 class="text-lg font-semibold text-text-primary">{{ pageTitle }}</h2>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        class="relative rounded-xl p-2.5 text-text-muted transition-all hover:bg-white/[0.05] hover:text-text-primary"
        aria-label="Notifications"
      >
        <Bell :size="18" />
        <span class="absolute right-2 top-2 size-1.5 rounded-full bg-accent shadow-[0_0_6px_2px] shadow-accent/60" />
      </button>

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
