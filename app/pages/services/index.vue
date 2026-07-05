<script setup lang="ts">
import { Plus, ExternalLink, Pencil, Trash2 } from '@lucide/vue'
import type { HomelabService } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: services, refresh, pending } = await useFetch<HomelabService[]>('/api/services')

onMounted(async () => {
  try {
    await $fetch('/api/services/health')
    await refresh()
  }
  catch {
    // SSH may not be configured yet
  }
})

const showModal = ref(false)
const editing = ref<HomelabService | null>(null)
const saving = ref(false)

const form = ref({
  name: '',
  url: '',
  description: '',
  container_name: '',
})

function openCreate() {
  editing.value = null
  form.value = { name: '', url: '', description: '', container_name: '' }
  showModal.value = true
}

function openEdit(service: HomelabService) {
  editing.value = service
  form.value = {
    name: service.name,
    url: service.url || '',
    description: service.description || '',
    container_name: service.container_name || '',
  }
  showModal.value = true
}

async function saveService() {
  saving.value = true
  const payload = {
    name: form.value.name,
    url: form.value.url.trim() || null,
    description: form.value.description || null,
    container_name: form.value.container_name.trim() || null,
  }

  try {
    if (editing.value) {
      await $fetch(`/api/services/${editing.value.id}`, { method: 'PATCH', body: payload })
    }
    else {
      await $fetch('/api/services', { method: 'POST', body: payload })
    }
    showModal.value = false
    await refresh()
  }
  finally {
    saving.value = false
  }
}

async function deleteService(id: string) {
  if (!confirm('Delete this service?')) return
  await $fetch(`/api/services/${id}`, { method: 'DELETE' })
  await refresh()
}

function statusBadge(status: string) {
  const map: Record<string, 'success' | 'danger' | 'warning' | 'muted'> = {
    online: 'success',
    offline: 'danger',
    degraded: 'warning',
    unknown: 'muted',
  }
  return map[status] || 'muted'
}
</script>

<template>
  <div>
    <PageHeader hero title="Homelab Services" description="Monitor and access your self-hosted services">
      <template #actions>
        <Button :icon="Plus" @click="openCreate">Add Service</Button>
      </template>
    </PageHeader>

    <div v-if="pending" class="text-text-muted">Loading...</div>
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="service in services" :key="service.id" padding variant="glass" interactive>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="font-medium text-text-primary">{{ service.name }}</h3>
              <Badge :status="statusBadge(service.status)" dot>{{ service.status }}</Badge>
            </div>
            <p v-if="service.description" class="mt-1 text-sm text-text-muted">{{ service.description }}</p>
            <p v-if="service.container_name" class="mt-1 font-mono text-xs text-text-muted">{{ service.container_name }}</p>
            <a
              v-if="service.url"
              :href="service.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:text-accent-hover"
            >
              {{ service.url }}
              <ExternalLink :size="14" />
            </a>
          </div>
          <div class="flex gap-1">
            <Button size="xs" variant="ghost" :icon="Pencil" @click="openEdit(service)" />
            <Button size="xs" variant="ghost" :icon="Trash2" @click="deleteService(service.id)" />
          </div>
        </div>
      </Card>
    </div>

    <EmptyState
      v-if="!pending && !services?.length"
      title="No services configured"
      description="Add your homelab services to monitor them"
    >
      <template #action>
        <Button :icon="Plus" @click="openCreate">Add Service</Button>
      </template>
    </EmptyState>

    <Modal v-model:open="showModal" :title="editing ? 'Edit Service' : 'Add Service'">
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Name</label>
          <Input v-model="form.name" placeholder="n8n" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">URL <span class="text-text-muted">(optional)</span></label>
          <Input v-model="form.url" placeholder="https://n8n.local" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Docker container name</label>
          <Input v-model="form.container_name" placeholder="n8n" />
          <p class="mt-1 text-xs text-text-muted">Matched against `docker ps` on your server via SSH. Falls back to service name if empty.</p>
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Description</label>
          <Textarea v-model="form.description" :rows="2" />
        </div>
      </div>
      <template #footer>
        <Button variant="ghost" @click="showModal = false">Cancel</Button>
        <Button :loading="saving" @click="saveService">{{ editing ? 'Save' : 'Add' }}</Button>
      </template>
    </Modal>
  </div>
</template>
