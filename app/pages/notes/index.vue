<script setup lang="ts">
import { Plus, Pin, Pencil, Trash2 } from '@lucide/vue'
import type { Note } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: notes, refresh, pending } = await useFetch<Note[]>('/api/notes')
const showModal = ref(false)
const editingNote = ref<Note | null>(null)
const saving = ref(false)

const form = ref({
  title: '',
  content: '',
  tags: '',
  pinned: false,
})

function openCreate() {
  editingNote.value = null
  form.value = { title: '', content: '', tags: '', pinned: false }
  showModal.value = true
}

function openEdit(note: Note) {
  editingNote.value = note
  form.value = {
    title: note.title,
    content: note.content,
    tags: note.tags.join(', '),
    pinned: note.pinned,
  }
  showModal.value = true
}

async function saveNote() {
  saving.value = true
  const payload = {
    title: form.value.title,
    content: form.value.content,
    tags: form.value.tags ? form.value.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    pinned: form.value.pinned,
  }

  try {
    if (editingNote.value) {
      await $fetch(`/api/notes/${editingNote.value.id}`, { method: 'PATCH', body: payload })
    }
    else {
      await $fetch('/api/notes', { method: 'POST', body: payload })
    }
    showModal.value = false
    await refresh()
  }
  finally {
    saving.value = false
  }
}

async function deleteNote(id: string) {
  if (!confirm('Delete this note?')) return
  await $fetch(`/api/notes/${id}`, { method: 'DELETE' })
  await refresh()
}

const sortedNotes = computed(() => {
  if (!notes.value) return []
  return [...notes.value].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  })
})
</script>

<template>
  <div>
    <PageHeader hero title="Notes" description="Markdown notes with tags and pinning">
      <template #actions>
        <Button :icon="Plus" @click="openCreate">New Note</Button>
      </template>
    </PageHeader>

    <div v-if="pending" class="text-text-muted">Loading...</div>
    <EmptyState
      v-else-if="!sortedNotes.length"
      title="No notes yet"
      description="Create your first markdown note"
      :icon="Pin"
    >
      <template #action>
        <Button :icon="Plus" @click="openCreate">New Note</Button>
      </template>
    </EmptyState>

    <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card
        v-for="note in sortedNotes"
        :key="note.id"
        padding
        variant="glass"
        interactive
        class="group cursor-pointer"
        @click="navigateTo(`/notes/${note.id}`)"
      >
        <div class="mb-3 flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <Pin v-if="note.pinned" :size="14" class="text-accent shrink-0" />
              <h3 class="truncate font-medium text-text-primary">{{ note.title }}</h3>
            </div>
            <p class="mt-1 text-xs text-text-muted">
              {{ new Date(note.updated_at).toLocaleDateString() }}
            </p>
          </div>
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" @click.stop>
            <Button size="xs" variant="ghost" :icon="Pencil" @click="openEdit(note)" />
            <Button size="xs" variant="ghost" :icon="Trash2" @click="deleteNote(note.id)" />
          </div>
        </div>
        <p class="line-clamp-3 text-sm text-text-muted">{{ note.content || 'Empty note' }}</p>
        <div v-if="note.tags.length" class="mt-3 flex flex-wrap gap-1">
          <Badge v-for="tag in note.tags" :key="tag" size="xs" status="muted">{{ tag }}</Badge>
        </div>
      </Card>
    </div>

    <Modal v-model:open="showModal" :title="editingNote ? 'Edit Note' : 'New Note'" size="lg">
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Title</label>
          <Input v-model="form.title" placeholder="Note title" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Content (Markdown)</label>
          <Textarea v-model="form.content" :rows="10" placeholder="# My Note" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Tags</label>
          <Input v-model="form.tags" placeholder="dev, ideas" />
        </div>
        <label class="flex items-center gap-2 text-sm text-text-secondary">
          <input v-model="form.pinned" type="checkbox" class="rounded border-border">
          Pin this note
        </label>
      </div>
      <template #footer>
        <Button variant="ghost" @click="showModal = false">Cancel</Button>
        <Button :loading="saving" @click="saveNote">{{ editingNote ? 'Save' : 'Create' }}</Button>
      </template>
    </Modal>
  </div>
</template>
