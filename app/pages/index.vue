<script setup lang="ts">
import {
  CheckSquare,
  FileText,
  Mail,
  Zap,
  Server,
  Activity,
} from '@lucide/vue'
import type { Task, Note, EmailApproval, AutomationEvent, HomelabService } from '#shared/types/database'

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
</script>

<template>
  <div>
    <PageHeader
      title="Dashboard"
      description="Your private productivity and homelab command center"
      metadata="Vanneberg Hub · Jacques"
    />

    <div class="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Active Tasks"
        :value="stats?.tasks.active ?? 0"
        :icon="CheckSquare"
        status="info"
        :metadata="`${stats?.tasks.total ?? 0} total`"
      />
      <StatCard
        label="Notes"
        :value="stats?.notes.total ?? 0"
        :icon="FileText"
        status="default"
        :metadata="`${stats?.notes.pinned ?? 0} pinned`"
      />
      <StatCard
        label="Pending Emails"
        :value="stats?.emails.pending ?? 0"
        :icon="Mail"
        status="warning"
      />
      <StatCard
        label="Services Online"
        :value="`${stats?.services.online ?? 0}/${stats?.services.total ?? 0}`"
        :icon="Server"
        status="success"
      />
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card padding>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-medium text-text-primary">Recent Tasks</h3>
          <NuxtLink to="/tasks" class="text-sm text-accent hover:text-accent-hover">View all</NuxtLink>
        </div>
        <div v-if="!recentTasks?.length" class="text-sm text-text-muted">No tasks yet</div>
        <ul v-else class="space-y-3">
          <li
            v-for="task in recentTasks"
            :key="task.id"
            class="flex items-center justify-between rounded-lg border border-border-subtle px-3 py-2"
          >
            <span class="text-sm text-text-primary">{{ task.title }}</span>
            <Badge :status="task.status === 'done' ? 'success' : task.priority === 'urgent' ? 'danger' : 'muted'">
              {{ task.status }}
            </Badge>
          </li>
        </ul>
      </Card>

      <Card padding>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-medium text-text-primary">Automation Events</h3>
          <NuxtLink to="/events" class="text-sm text-accent hover:text-accent-hover">View all</NuxtLink>
        </div>
        <div v-if="!recentEvents?.length" class="text-sm text-text-muted">No events yet</div>
        <ul v-else class="space-y-3">
          <li
            v-for="event in recentEvents"
            :key="event.id"
            class="rounded-lg border border-border-subtle px-3 py-2"
          >
            <div class="flex items-center gap-2">
              <Activity :size="14" class="text-accent" />
              <span class="text-sm font-medium text-text-primary">{{ event.title }}</span>
            </div>
            <p class="mt-1 text-xs text-text-muted">{{ event.source }} · {{ event.type }}</p>
          </li>
        </ul>
      </Card>

      <Card padding class="lg:col-span-2">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-medium text-text-primary">Homelab Services</h3>
          <NuxtLink to="/services" class="text-sm text-accent hover:text-accent-hover">Manage</NuxtLink>
        </div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <a
            v-for="service in services"
            :key="service.id"
            :href="service.url"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-3 rounded-lg border border-border-subtle p-3 hover:bg-surface-3 transition-colors"
          >
            <Badge
              :status="service.status === 'online' ? 'success' : service.status === 'degraded' ? 'warning' : 'danger'"
              dot
            >
              {{ service.status }}
            </Badge>
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-text-primary">{{ service.name }}</p>
              <p class="truncate text-xs text-text-muted">{{ service.url }}</p>
            </div>
          </a>
        </div>
        <EmptyState
          v-if="!services?.length"
          title="No services configured"
          description="Add homelab services to monitor them from your dashboard"
          :icon="Server"
        />
      </Card>
    </div>
  </div>
</template>
