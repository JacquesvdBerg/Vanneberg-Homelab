<script setup lang="ts">
interface Props {
  title: string
  description?: string
  metadata?: string
}

defineProps<Props>()
</script>

<template>
  <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 class="text-2xl font-semibold text-text-primary">{{ title }}</h1>
      <p v-if="description" class="mt-1 text-sm text-text-muted">{{ description }}</p>
      <p v-if="metadata" class="mt-1 text-xs text-text-muted font-mono">{{ metadata }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
