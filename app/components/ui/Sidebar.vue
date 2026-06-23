<script setup lang="ts">
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  Mail,
  FolderKanban,
  Zap,
  Server,
  Hexagon,
} from '@lucide/vue'

const route = useRoute()
const config = useRuntimeConfig()

const navigation = [
  { name: 'Dashboard', to: '/', icon: LayoutDashboard },
  { name: 'Tasks', to: '/tasks', icon: CheckSquare },
  { name: 'Notes', to: '/notes', icon: FileText },
  { name: 'Email Approvals', to: '/email-approvals', icon: Mail },
  { name: 'Projects', to: '/projects', icon: FolderKanban },
  { name: 'Automation Events', to: '/events', icon: Zap },
  { name: 'Homelab Services', to: '/services', icon: Server },
]

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="flex h-full w-64 flex-col border-r border-border bg-surface-1">
    <div class="flex h-16 items-center gap-3 border-b border-border px-5">
      <div class="flex size-8 items-center justify-center rounded-lg bg-accent text-white">
        <Hexagon :size="18" />
      </div>
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-text-primary">{{ config.public.appName }}</p>
        <p class="truncate text-xs text-text-muted">Private OS</p>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto p-3">
      <ul class="space-y-1">
        <li v-for="item in navigation" :key="item.to">
          <NuxtLink
            :to="item.to"
            :class="cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.to)
                ? 'bg-accent/10 text-accent'
                : 'text-text-secondary hover:bg-surface-3 hover:text-text-primary',
            )"
          >
            <component :is="item.icon" :size="18" />
            {{ item.name }}
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <div class="border-t border-border p-4">
      <p class="text-xs text-text-muted">Jacques · Vanneberg</p>
    </div>
  </aside>
</template>
