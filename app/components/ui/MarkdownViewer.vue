<script setup lang="ts">
import { marked } from 'marked'
import DOMPurify from 'dompurify'

interface Props {
  content: string
  loading?: boolean
}

const props = defineProps<Props>()

const html = computed(() => {
  if (!props.content) return ''
  const raw = marked.parse(props.content, { async: false }) as string
  if (import.meta.client) {
    return DOMPurify.sanitize(raw)
  }
  return raw
})
</script>

<template>
  <div v-if="loading" class="animate-pulse space-y-3">
    <div class="h-4 bg-surface-3 rounded w-3/4" />
    <div class="h-4 bg-surface-3 rounded w-full" />
    <div class="h-4 bg-surface-3 rounded w-5/6" />
  </div>
  <div v-else class="prose-hub" v-html="html" />
</template>
