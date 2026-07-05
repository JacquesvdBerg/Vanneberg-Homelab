<script setup lang="ts">
import { Plus, Pencil, Trash2 } from '@lucide/vue'
import type { Task } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: tasks, refresh, pending } = await useFetch<Task[]>('/api/tasks')
const showModal = ref(false)
const editingTask = ref<Task | null>(null)
const saving = ref(false)

const form = ref({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  project: '',
  tags: '',
  due_date: '',
})

const statusOptions = [
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
  { label: 'Cancelled', value: 'cancelled' },
]

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
]

const projectOptions = [
  { label: 'VisionLink', value: 'visionlink' },
  { label: 'Stanchion', value: 'stanchion' },
  { label: 'Credence', value: 'credence' },
  { label: 'University', value: 'university' },
  { label: 'Personal', value: 'personal' },
]

const columns = [
  { key: 'title', label: 'Title' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'project', label: 'Project' },
  { key: 'due_date', label: 'Due' },
  { key: 'actions', label: '' },
]

function openCreate() {
  editingTask.value = null
  form.value = { title: '', description: '', status: 'todo', priority: 'medium', project: '', tags: '', due_date: '' }
  showModal.value = true
}

function openEdit(task: Task) {
  editingTask.value = task
  form.value = {
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    project: task.project || '',
    tags: task.tags.join(', '),
    due_date: task.due_date || '',
  }
  showModal.value = true
}

async function saveTask() {
  saving.value = true
  const payload = {
    title: form.value.title,
    description: form.value.description || null,
    status: form.value.status,
    priority: form.value.priority,
    project: form.value.project || null,
    tags: form.value.tags ? form.value.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    due_date: form.value.due_date || null,
  }

  try {
    if (editingTask.value) {
      await $fetch(`/api/tasks/${editingTask.value.id}`, { method: 'PATCH', body: payload })
    }
    else {
      await $fetch('/api/tasks', { method: 'POST', body: payload })
    }
    showModal.value = false
    await refresh()
  }
  finally {
    saving.value = false
  }
}

async function deleteTask(id: string) {
  if (!confirm('Delete this task?')) return
  await $fetch(`/api/tasks/${id}`, { method: 'DELETE' })
  await refresh()
}

function statusBadge(status: string) {
  const map: Record<string, 'muted' | 'info' | 'success' | 'danger'> = {
    todo: 'muted',
    in_progress: 'info',
    done: 'success',
    cancelled: 'danger',
  }
  return map[status] || 'muted'
}

function priorityBadge(priority: string) {
  const map: Record<string, 'muted' | 'warning' | 'danger'> = {
    low: 'muted',
    medium: 'muted',
    high: 'warning',
    urgent: 'danger',
  }
  return map[priority] || 'muted'
}
</script>

<template>
  <div>
    <PageHeader hero title="Tasks" description="Manage your tasks across all projects">
      <template #actions>
        <Button :icon="Plus" @click="openCreate">New Task</Button>
      </template>
    </PageHeader>

    <DataTable
      :columns="columns"
      :rows="tasks || []"
      :loading="pending"
      empty-title="No tasks yet"
      empty-description="Create your first task to get started"
    >
      <template #cell-status="{ value }">
        <Badge :status="statusBadge(String(value))">{{ value }}</Badge>
      </template>
      <template #cell-priority="{ value }">
        <Badge :status="priorityBadge(String(value))">{{ value }}</Badge>
      </template>
      <template #cell-project="{ value }">
        <span v-if="value" class="capitalize">{{ value }}</span>
        <span v-else class="text-text-muted">—</span>
      </template>
      <template #cell-actions="{ row }">
        <div class="flex gap-1">
          <Button size="xs" variant="ghost" :icon="Pencil" @click="openEdit(row as Task)" />
          <Button size="xs" variant="ghost" :icon="Trash2" @click="deleteTask((row as Task).id)" />
        </div>
      </template>
    </DataTable>

    <Modal v-model:open="showModal" :title="editingTask ? 'Edit Task' : 'New Task'">
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Title</label>
          <Input v-model="form.title" placeholder="Task title" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Description</label>
          <Textarea v-model="form.description" :rows="3" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm text-text-secondary">Status</label>
            <Select v-model="form.status" :options="statusOptions" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm text-text-secondary">Priority</label>
            <Select v-model="form.priority" :options="priorityOptions" />
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm text-text-secondary">Project</label>
            <Select v-model="form.project" :options="projectOptions" placeholder="No project" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm text-text-secondary">Due Date</label>
            <Input v-model="form.due_date" type="date" />
          </div>
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Tags (comma-separated)</label>
          <Input v-model="form.tags" placeholder="dev, urgent" />
        </div>
      </div>
      <template #footer>
        <Button variant="ghost" @click="showModal = false">Cancel</Button>
        <Button :loading="saving" @click="saveTask">{{ editingTask ? 'Save' : 'Create' }}</Button>
      </template>
    </Modal>
  </div>
</template>
