<script setup lang="ts">
import type { Component } from 'vue'

interface Props {
  title: string
  description?: string
  icon?: Component
}

defineProps<Props>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div
      v-if="icon"
      class="mb-4 flex size-14 items-center justify-center rounded-xl bg-surface-3 text-text-muted"
    >
      <component :is="icon" :size="28" />
    </div>
    <h3 class="text-lg font-medium text-text-primary">{{ title }}</h3>
    <p v-if="description" class="mt-2 max-w-sm text-sm text-text-muted">{{ description }}</p>
    <div v-if="$slots.action" class="mt-6">
      <slot name="action" />
    </div>
  </div>
</template>
