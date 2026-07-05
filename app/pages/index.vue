<script setup lang="ts">
import {
  CheckSquare,
  FileText,
  Mail,
  Server,
  Activity,
  ArrowRight,
  Zap,
  FolderKanban,
  Plus,
  Pin,
  ExternalLink,
  Clock,
  AlertCircle,
  Receipt,
} from '@lucide/vue'

definePageMeta({ middleware: 'auth' })

const { user } = useAuth()
const { data: dashboard, pending, refresh } = await useFetch('/api/dashboard')
const { data: health } = useFetch('/api/services/health', {
  server: false,
  lazy: true,
  refreshInterval: 60_000,
})

const quickTask = ref('')
const creatingTask = ref(false)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const displayName = computed(() => {
  const email = user.value?.email ?? ''
  const name = email.split('@')[0]
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : 'Jacques'
})

const now = ref(new Date())
let clockTimer: ReturnType<typeof setInterval>
onMounted(() => {
  clockTimer = setInterval(() => { now.value = new Date() }, 60_000)
})
onUnmounted(() => clearInterval(clockTimer))

const formattedTime = computed(() =>
  now.value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
)
const formattedDate = computed(() =>
  now.value.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }),
)

const stats = computed(() => dashboard.value?.stats)

const servicesOnline = computed(() => {
  if (health.value?.services?.length) {
    return health.value.services.filter(s => s.status === 'online').length
  }
  return stats.value?.services.online ?? 0
})

const liveServices = computed(() => {
  const services = dashboard.value?.services ?? []
  const healthMap = new Map(health.value?.services?.map(s => [s.id, s.status]) ?? [])
  if (!healthMap.size) return services
  return services.map(service => ({
    ...service,
    status: healthMap.get(service.id) ?? service.status,
  }))
})

const modules = [
  { name: 'Tasks', desc: 'Manage work', to: '/tasks', icon: CheckSquare, color: '#60a5fa' },
  { name: 'Notes', desc: 'Markdown docs', to: '/notes', icon: FileText, color: '#9b8ef5' },
  { name: 'Emails', desc: 'Approve drafts', to: '/email-approvals', icon: Mail, color: '#fbbf24' },
  { name: 'Hosting', desc: 'VisionLink billing', to: '/hosting', icon: Receipt, color: '#6366f1' },
  { name: 'Projects', desc: '5 ventures', to: '/projects', icon: FolderKanban, color: '#34d399' },
  { name: 'Events', desc: 'n8n log', to: '/events', icon: Zap, color: '#f472b6' },
  { name: 'Services', desc: 'Homelab', to: '/services', icon: Server, color: '#22d3ee' },
]

async function createQuickTask() {
  if (!quickTask.value.trim()) return
  creatingTask.value = true
  try {
    await $fetch('/api/tasks', {
      method: 'POST',
      body: { title: quickTask.value.trim(), status: 'todo', priority: 'medium' },
    })
    quickTask.value = ''
    await refresh()
  }
  finally {
    creatingTask.value = false
  }
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount)
}

function invoiceBadge(status: string) {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'muted'> = {
    draft: 'muted', pending_approval: 'warning', sent: 'info', paid: 'success', overdue: 'danger',
  }
  return map[status] ?? 'muted'
}

function priorityBadge(priority: string) {
  const map: Record<string, 'muted' | 'warning' | 'danger'> = {
    low: 'muted', medium: 'muted', high: 'warning', urgent: 'danger',
  }
  return map[priority] ?? 'muted'
}

function formatRelative(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return new Date(date).toLocaleDateString()
}
</script>

<template>
  <div class="space-y-6">
    <!-- Hero -->
    <section class="relative overflow-hidden rounded-2xl border border-white/[0.06] hub-glass">
      <div class="absolute -right-20 -top-20 size-64 rounded-full bg-accent/15 blur-3xl" />
      <div class="absolute -bottom-24 left-1/4 size-56 rounded-full bg-info/10 blur-3xl" />
      <div class="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:justify-between lg:p-8">
        <div class="min-w-0">
          <h1 class="text-3xl font-bold tracking-tight lg:text-4xl">
            <span class="text-text-secondary">{{ greeting }}, </span>
            <span class="hub-gradient-text">{{ displayName }}</span>
          </h1>
          <div v-if="health?.configured" class="mt-3">
            <span
              :class="cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium',
                health.hubStatus === 'online' && 'bg-success/10 text-success',
                health.hubStatus === 'degraded' && 'bg-warning/10 text-warning',
                health.hubStatus === 'offline' && 'bg-danger/10 text-danger',
                health.hubStatus === 'unknown' && 'bg-white/[0.04] text-text-muted',
              )"
            >
              <span
                :class="cn(
                  'size-1.5 rounded-full',
                  health.hubStatus === 'online' && 'bg-success shadow-[0_0_6px_1px] shadow-success/50',
                  health.hubStatus === 'degraded' && 'bg-warning shadow-[0_0_6px_1px] shadow-warning/50',
                  health.hubStatus === 'offline' && 'bg-danger shadow-[0_0_6px_1px] shadow-danger/50',
                  health.hubStatus === 'unknown' && 'bg-text-muted',
                )"
              />
              {{ health.summary }}
            </span>
          </div>
        </div>
        <div class="flex shrink-0 flex-col gap-3 sm:items-end">
          <div class="rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 sm:text-right">
            <p class="text-2xl font-bold tabular-nums text-text-primary">{{ formattedTime }}</p>
            <p class="text-[11px] text-text-muted">{{ formattedDate }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <NuxtLink to="/tasks">
              <Button size="sm" :icon="Plus">New Task</Button>
            </NuxtLink>
            <NuxtLink to="/notes">
              <Button size="sm" variant="secondary" :icon="FileText">New Note</Button>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="hub-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <NuxtLink to="/tasks" class="block">
        <StatCard label="Active Tasks" :value="stats?.tasks.active ?? 0" :icon="CheckSquare" status="info" :metadata="`${stats?.tasks.total ?? 0} total in Supabase`" :loading="pending" />
      </NuxtLink>
      <NuxtLink to="/notes" class="block">
        <StatCard label="Notes" :value="stats?.notes.total ?? 0" :icon="FileText" status="default" :metadata="`${stats?.notes.pinned ?? 0} pinned`" :loading="pending" />
      </NuxtLink>
      <NuxtLink to="/email-approvals" class="block">
        <StatCard label="Pending Emails" :value="stats?.emails.pending ?? 0" :icon="Mail" status="warning" metadata="Awaiting your approval" :loading="pending" />
      </NuxtLink>
      <NuxtLink to="/hosting" class="block">
        <StatCard label="Unpaid Invoices" :value="stats?.invoices.unpaid ?? 0" :icon="Receipt" status="warning" :metadata="`${stats?.invoices.draft ?? 0} drafts ready`" :loading="pending" />
      </NuxtLink>
      <NuxtLink to="/services" class="block">
        <StatCard label="Services Online" :value="`${servicesOnline}/${stats?.services.total ?? 0}`" :icon="Server" status="success" metadata="Live from docker ps" :loading="pending" />
      </NuxtLink>
    </section>

    <!-- Bento grid -->
    <section class="grid gap-6 lg:grid-cols-12">
      <!-- Focus + quick add -->
      <Card padding variant="glass" class="lg:col-span-7">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow-warning text-warning">
              <AlertCircle :size="16" />
            </div>
            <div>
              <h3 class="font-semibold text-text-primary">Focus</h3>
              <p class="text-xs text-text-muted">Urgent & due soon</p>
            </div>
          </div>
          <NuxtLink to="/tasks" class="hub-link inline-flex items-center gap-1 text-xs">
            All tasks <ArrowRight :size="12" />
          </NuxtLink>
        </div>

        <form class="mb-4 flex gap-2" @submit.prevent="createQuickTask">
          <Input v-model="quickTask" placeholder="Quick add a task…" class="flex-1" />
          <Button type="submit" :loading="creatingTask" :icon="Plus">Add</Button>
        </form>

        <div v-if="pending" class="space-y-2">
          <Skeleton v-for="i in 3" :key="i" height="3rem" />
        </div>
        <ul v-else-if="dashboard?.focusTasks?.length" class="space-y-2">
          <li
            v-for="task in dashboard.focusTasks"
            :key="task.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-text-primary">{{ task.title }}</p>
              <p class="text-xs text-text-muted">
                <span v-if="task.due_date" class="inline-flex items-center gap-1">
                  <Clock :size="11" /> Due {{ task.due_date }}
                </span>
                <span v-else>{{ task.project || 'No project' }}</span>
              </p>
            </div>
            <Badge :status="priorityBadge(task.priority)">{{ task.priority }}</Badge>
          </li>
        </ul>
        <div v-else class="rounded-xl border border-dashed border-white/[0.08] py-10 text-center">
          <p class="text-sm text-text-muted">No urgent items — you're clear</p>
          <NuxtLink to="/tasks" class="hub-link mt-2 inline-block text-xs">Create a task</NuxtLink>
        </div>
      </Card>

      <!-- Attention -->
      <Card padding variant="glass" class="lg:col-span-5">
        <div class="mb-5 flex items-center gap-2">
          <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow text-accent">
            <Mail :size="16" />
          </div>
          <div>
            <h3 class="font-semibold text-text-primary">Needs Approval</h3>
            <p class="text-xs text-text-muted">Hosting invoices & n8n drafts</p>
          </div>
        </div>
        <div v-if="dashboard?.pendingApprovals?.length" class="space-y-2">
          <NuxtLink
            v-for="email in dashboard.pendingApprovals"
            :key="email.id"
            to="/email-approvals"
            class="block rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-warning/20 hover:bg-warning/5"
          >
            <p class="truncate text-sm font-medium text-text-primary">{{ email.subject }}</p>
            <p class="mt-0.5 truncate text-xs text-text-muted">{{ email.sender }}</p>
          </NuxtLink>
        </div>
        <div v-else class="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] text-center">
          <Mail :size="24" class="mb-2 text-text-muted" />
          <p class="text-sm text-text-muted">No pending emails</p>
        </div>
      </Card>

      <!-- VisionLink billing -->
      <Card padding variant="glass" class="lg:col-span-12">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow text-accent">
              <Receipt :size="16" />
            </div>
            <div>
              <h3 class="font-semibold text-text-primary">VisionLink Hosting</h3>
              <p class="text-xs text-text-muted">Invoices & payment tracking</p>
            </div>
          </div>
          <NuxtLink to="/hosting" class="hub-link text-xs">Manage billing</NuxtLink>
        </div>
        <div v-if="dashboard?.hostingInvoices?.length" class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="invoice in dashboard.hostingInvoices"
            :key="invoice.id"
            to="/hosting"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-accent/20 hover:bg-accent/5"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-text-primary">{{ invoice.client?.company || invoice.client?.name }}</p>
              <p class="text-xs text-text-muted">{{ invoice.period }} · {{ formatMoney(Number(invoice.amount)) }}</p>
            </div>
            <Badge :status="invoiceBadge(invoice.status)">{{ invoice.status.replace('_', ' ') }}</Badge>
          </NuxtLink>
        </div>
        <div v-else class="rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-sm text-text-muted">
          No open invoices — <NuxtLink to="/hosting" class="hub-link">add clients & generate</NuxtLink>
        </div>
      </Card>

      <!-- Activity feed -->
      <Card padding variant="glass" class="lg:col-span-5">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow text-accent">
              <Activity :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Activity</h3>
          </div>
          <NuxtLink to="/events" class="hub-link text-xs">Events</NuxtLink>
        </div>
        <div v-if="dashboard?.activity?.length" class="relative space-y-0">
          <div class="absolute left-[15px] top-2 bottom-2 w-px bg-white/[0.06]" />
          <div
            v-for="item in dashboard.activity"
            :key="item.id"
            class="relative flex gap-3 py-2.5 pl-1"
          >
            <div
              :class="cn(
                'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg',
                item.type === 'task' ? 'hub-icon-glow-info text-info' : 'hub-icon-glow text-accent',
              )"
            >
              <CheckSquare v-if="item.type === 'task'" :size="14" />
              <Zap v-else :size="14" />
            </div>
            <div class="min-w-0 flex-1 pt-0.5">
              <p class="truncate text-sm font-medium text-text-primary">{{ item.title }}</p>
              <p class="text-xs text-text-muted">{{ item.subtitle }} · {{ formatRelative(item.at) }}</p>
            </div>
          </div>
        </div>
        <div v-else class="rounded-xl border border-dashed border-white/[0.08] py-10 text-center text-sm text-text-muted">
          Activity will appear as you use the hub
        </div>
      </Card>

      <!-- Projects -->
      <Card padding variant="glass" class="lg:col-span-7">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow-success text-success">
              <FolderKanban :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Projects</h3>
          </div>
          <NuxtLink to="/projects" class="hub-link text-xs">View all</NuxtLink>
        </div>
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="project in dashboard?.projects"
            :key="project.id"
            :to="`/tasks?project=${project.slug}`"
            class="group rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-white/[0.1] hover:bg-white/[0.04]"
          >
            <div class="flex items-center gap-2">
              <div class="size-2.5 rounded-full" :style="{ backgroundColor: project.color || '#7c6cf0' }" />
              <span class="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{{ project.name }}</span>
            </div>
            <p class="mt-2 text-2xl font-bold text-text-primary">{{ project.active }}</p>
            <p class="text-[11px] text-text-muted">{{ project.active }} active · {{ project.total }} total</p>
          </NuxtLink>
        </div>
      </Card>

      <!-- Pinned notes -->
      <Card padding variant="glass" class="lg:col-span-4">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Pin :size="16" class="text-accent" />
            <h3 class="font-semibold text-text-primary">Pinned Notes</h3>
          </div>
          <NuxtLink to="/notes" class="hub-link text-xs">All notes</NuxtLink>
        </div>
        <ul v-if="dashboard?.pinnedNotes?.length" class="space-y-2">
          <li v-for="note in dashboard.pinnedNotes" :key="note.id">
            <NuxtLink
              :to="`/notes/${note.id}`"
              class="block rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-accent/20 hover:bg-accent/5"
            >
              <p class="truncate text-sm font-medium text-text-primary">{{ note.title }}</p>
              <p class="mt-1 line-clamp-2 text-xs text-text-muted">{{ note.content || 'Empty' }}</p>
            </NuxtLink>
          </li>
        </ul>
        <div v-else class="rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-sm text-text-muted">
          Pin notes for quick access
        </div>
      </Card>

      <!-- Homelab -->
      <Card padding variant="glass" class="lg:col-span-8">
        <div class="mb-5 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex size-8 items-center justify-center rounded-lg hub-icon-glow-success text-success">
              <Server :size="16" />
            </div>
            <h3 class="font-semibold text-text-primary">Homelab Launcher</h3>
          </div>
          <NuxtLink to="/services" class="hub-link text-xs">Manage</NuxtLink>
        </div>
        <div v-if="liveServices.length" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <component
            :is="service.url ? 'a' : 'div'"
            v-for="service in liveServices"
            :key="service.id"
            :href="service.url || undefined"
            :target="service.url ? '_blank' : undefined"
            :rel="service.url ? 'noopener noreferrer' : undefined"
            class="group flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-4 transition-all hover:border-accent/20 hover:bg-accent/5"
            :class="!service.url && 'cursor-default'"
          >
            <Badge :status="service.status === 'online' ? 'success' : service.status === 'degraded' ? 'warning' : 'danger'" dot>
              {{ service.status }}
            </Badge>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-text-primary">{{ service.name }}</p>
              <p class="truncate text-xs text-text-muted">{{ service.url || service.container_name || 'No URL' }}</p>
            </div>
            <ExternalLink v-if="service.url" :size="14" class="shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
          </component>
        </div>
        <EmptyState v-else title="No services yet" description="Add n8n, Plex, or any homelab tool" :icon="Server">
          <template #action>
            <NuxtLink to="/services"><Button size="sm" :icon="Plus">Add Service</Button></NuxtLink>
          </template>
        </EmptyState>
      </Card>

      <!-- Module launcher -->
      <Card padding variant="glass" class="lg:col-span-4">
        <h3 class="mb-4 font-semibold text-text-primary">Modules</h3>
        <div class="grid grid-cols-2 gap-2">
          <NuxtLink
            v-for="mod in modules"
            :key="mod.to"
            :to="mod.to"
            class="group rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-white/[0.1] hover:bg-white/[0.04]"
          >
            <div
              class="mb-2 flex size-8 items-center justify-center rounded-lg"
              :style="{ backgroundColor: `${mod.color}18`, color: mod.color }"
            >
              <component :is="mod.icon" :size="16" />
            </div>
            <p class="text-sm font-medium text-text-primary">{{ mod.name }}</p>
            <p class="text-[10px] text-text-muted">{{ mod.desc }}</p>
          </NuxtLink>
        </div>
      </Card>
    </section>
  </div>
</template>
