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
  Receipt,
} from '@lucide/vue'

const route = useRoute()
const config = useRuntimeConfig()
const { isOpen, close } = useSidebar()

const navigation = [
  { name: 'Dashboard', to: '/', icon: LayoutDashboard },
  { name: 'Tasks', to: '/tasks', icon: CheckSquare },
  { name: 'Notes', to: '/notes', icon: FileText },
  { name: 'Email Approvals', to: '/email-approvals', icon: Mail },
  { name: 'VisionLink Hosting', to: '/hosting', icon: Receipt },
  { name: 'Projects', to: '/projects', icon: FolderKanban },
  { name: 'Automation Events', to: '/events', icon: Zap },
  { name: 'Homelab Services', to: '/services', icon: Server },
]

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

watch(() => route.fullPath, () => close())
</script>

<template>
  <!-- Mobile backdrop -->
  <Transition
    enter-active-class="transition-opacity duration-300"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-200"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      class="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
      @click="close"
    />
  </Transition>

  <aside
    :class="cn(
      'fixed inset-y-0 left-0 z-40 flex h-full w-64 shrink-0 flex-col border-r border-white/[0.06] hub-glass-strong transition-transform duration-300 ease-out lg:relative lg:z-20 lg:translate-x-0',
      isOpen ? 'translate-x-0' : '-translate-x-full',
    )"
  >
    <div class="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
      <div class="relative flex size-9 items-center justify-center rounded-xl hub-btn-primary text-white shadow-lg">
        <Hexagon :size="18" />
        <div class="absolute inset-0 rounded-xl animate-pulse-glow bg-accent/20 blur-md -z-10" />
      </div>
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-text-primary">{{ config.public.appName }}</p>
        <p class="truncate text-[11px] font-medium uppercase tracking-widest text-text-muted">Private OS</p>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto p-3">
      <p class="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-text-muted">Modules</p>
      <ul class="space-y-0.5">
        <li v-for="item in navigation" :key="item.to">
          <NuxtLink
            :to="item.to"
            :class="cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
              isActive(item.to)
                ? 'hub-nav-active'
                : 'text-text-secondary hover:bg-white/[0.04] hover:text-text-primary',
            )"
          >
            <component
              :is="item.icon"
              :size="18"
              :class="isActive(item.to) ? 'text-accent' : 'text-text-muted'"
            />
            {{ item.name }}
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <div class="border-t border-white/[0.06] p-4">
      <div class="rounded-xl bg-white/[0.03] px-3 py-2.5">
        <p class="text-xs font-medium text-text-primary">Jacques Vanneberg</p>
        <p class="text-[11px] text-text-muted">Operator · Online</p>
      </div>
    </div>
  </aside>
</template>
