<script setup lang="ts">
import { ArrowLeft, Pencil } from '@lucide/vue'
import type { Note } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const { data: note, refresh } = await useFetch<Note>(`/api/notes/${route.params.id}`)
const editing = ref(false)
const saving = ref(false)
const content = ref('')

watch(note, (value) => {
  if (value) content.value = value.content
}, { immediate: true })

async function saveContent() {
  if (!note.value) return
  saving.value = true
  try {
    await $fetch(`/api/notes/${note.value.id}`, {
      method: 'PATCH',
      body: { content: content.value },
    })
    editing.value = false
    await refresh()
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="note">
    <div class="mb-6">
      <NuxtLink to="/notes" class="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text-primary mb-4">
        <ArrowLeft :size="16" />
        Back to notes
      </NuxtLink>
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-semibold text-text-primary">{{ note.title }}</h1>
            <Badge v-if="note.pinned" status="info">Pinned</Badge>
          </div>
          <p class="mt-1 text-sm text-text-muted">
            Updated {{ new Date(note.updated_at).toLocaleString() }}
          </p>
          <div v-if="note.tags.length" class="mt-2 flex flex-wrap gap-1">
            <Badge v-for="tag in note.tags" :key="tag" size="xs" status="muted">{{ tag }}</Badge>
          </div>
        </div>
        <Button
          :variant="editing ? 'primary' : 'secondary'"
          :icon="Pencil"
          :loading="saving"
          @click="editing ? saveContent() : (editing = true)"
        >
          {{ editing ? 'Save' : 'Edit' }}
        </Button>
      </div>
    </div>

    <Card padding>
      <Textarea v-if="editing" v-model="content" :rows="20" class="font-mono" />
      <MarkdownViewer v-else :content="note.content" />
    </Card>
  </div>
</template>
