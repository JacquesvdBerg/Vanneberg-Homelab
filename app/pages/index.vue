<script setup lang="ts">
import {
  CheckSquare,
  FileText,
  Mail,
  Server,
  Activity,
  ArrowRight,
  Zap,
} from '@lucide/vue'
import type { Task, AutomationEvent, HomelabService } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: stats, pending } = await useFetch<{
  tasks: { total: number; active: number }
  notes: { total: number; pinned: number }
  emails: { pending: number }
  events: { recent: number }
  services: { online: number; total: number }
}>('/api/dashboard')

const { data: recentTasks } = await useFetch<Task[]>('/api/tasks', { query: { limit: 5 } })
const { data: recentEvents } = await useFetch<AutomationEvent[]>('/api/events', { query: { limit: 5 } })
const { data: services } = await useFetch<HomelabService[]>('/api/services')

const quickLinks = [
  { label: 'New Task', to: '/tasks', icon: CheckSquare },
  { label: 'New Note', to: '/notes', icon: FileText },
  { label: 'View Events', to: '/events', icon: Zap },
]
</script>

<template>
  <div>
    <!-- Hero banner -->
    <div class="relative mb-8 overflow-hidden rounded-2xl border border-white/[0.06] hub-glass p-6 lg:p-8">
      <div class="absolute -right-16 -top-16 size-48 rounded-full bg-accent/10 blur-3xl" />
      <div class="absolute -bottom-16 -left-16 size-40 rounded-full bg-info/10 blur-3xl" />
      <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-widest text-accent">Command Center</p>
          <h1 class="mt-2 text-3xl font-bold tracking-tight hub-gradient-text lg:text-4xl">
            Vanneberg Hub
          </h1>
          <p class="mt-3 max-w-lg text-sm leading-relaxed text-text-secondary">
            Your private operating system for tasks, notes, automations, and homelab services — all in one place.
          </p>
          <div class="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-1.5 text-[11px] font-mono text-text-muted">
            <span class="size-1.5 rounded-full bg-success animate-pulse-glow shadow-[0_0_6px_1px] shadow-success/50" />
            All systems operational
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <NuxtLink v-for="link in quickLinks" :key="link.to" :to="link.to">
            <Button variant="secondary" size="sm" :icon="link.icon">
              {{ link.label }}
            </Button>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="hub-stagger mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Active Tasks"
        :value="stats?.tasks.active ?? 0"
        :icon="CheckSquare"
        status="info"
        :metadata="`${stats?.tasks.total ?? 0} total`"
        :loading="pending"
      />
      <StatCard
        label="Notes"
        :value="stats?.notes.total ?? 0"
        :icon="FileText"
        status="default"
        :metadata="`${stats?.notes.pinned ?? 0} pinned`"
        :loading="pending"
      />
      <StatCard
        label="Pending Emails"
        :value="stats?.emails.pending ?? 0"
        :icon="Mail"
        status="warning"
        :loading="pending"
      />
      <StatCard
        label="Services Online"
        :value="`${stats?.services.online ?? 0}/${stats?.services.total ?? 0}`"
        :icon="Server"
        status="success"
        :loading="pending"
      />
    </div>

    <!-- Content grid -->
    <div class="grid gap-6 lg:grid-cols-2">
      <Card padding variant="glass">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow-info text-info">
              <CheckSquare :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Recent Tasks</h3>
          </div>
          <NuxtLink to="/tasks" class="hub-link inline-flex items-center gap-1">
            View all <ArrowRight :size="14" />
          </NuxtLink>
        </div>
        <div v-if="!recentTasks?.length" class="rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-sm text-text-muted">
          No tasks yet — create your first one
        </div>
        <ul v-else class="space-y-2">
          <li
            v-for="task in recentTasks"
            :key="task.id"
            class="group flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3 transition-all hover:border-white/[0.08] hover:bg-white/[0.04]"
          >
            <span class="text-sm font-medium text-text-primary">{{ task.title }}</span>
            <Badge :status="task.status === 'done' ? 'success' : task.priority === 'urgent' ? 'danger' : 'muted'">
              {{ task.status }}
            </Badge>
          </li>
        </ul>
      </Card>

      <Card padding variant="glass">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow text-accent">
              <Activity :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Automation Events</h3>
          </div>
          <NuxtLink to="/events" class="hub-link inline-flex items-center gap-1">
            View all <ArrowRight :size="14" />
          </NuxtLink>
        </div>
        <div v-if="!recentEvents?.length" class="rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-sm text-text-muted">
          No events yet — n8n workflows will log here
        </div>
        <ul v-else class="space-y-2">
          <li
            v-for="event in recentEvents"
            :key="event.id"
            class="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3 transition-all hover:border-white/[0.08] hover:bg-white/[0.04]"
          >
            <div class="flex items-center gap-2">
              <Activity :size="14" class="text-accent" />
              <span class="text-sm font-medium text-text-primary">{{ event.title }}</span>
            </div>
            <p class="mt-1 pl-5 text-xs text-text-muted">{{ event.source }} · {{ event.type }}</p>
          </li>
        </ul>
      </Card>

      <Card padding variant="glass" class="lg:col-span-2">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow-success text-success">
              <Server :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Homelab Services</h3>
          </div>
          <NuxtLink to="/services" class="hub-link inline-flex items-center gap-1">
            Manage <ArrowRight :size="14" />
          </NuxtLink>
        </div>
        <div v-if="services?.length" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <a
            v-for="service in services"
            :key="service.id"
            :href="service.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-4 transition-all hover:border-accent/20 hover:bg-accent/5 hover:shadow-[0_0_24px_-8px] hover:shadow-accent/20"
          >
            <Badge
              :status="service.status === 'online' ? 'success' : service.status === 'degraded' ? 'warning' : 'danger'"
              dot
            >
              {{ service.status }}
            </Badge>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{{ service.name }}</p>
              <p class="truncate text-xs text-text-muted">{{ service.url }}</p>
            </div>
          </a>
        </div>
        <EmptyState
          v-else
          title="No services configured"
          description="Add homelab services to monitor them from your dashboard"
          :icon="Server"
        />
      </Card>
    </div>
  </div>
</template>
