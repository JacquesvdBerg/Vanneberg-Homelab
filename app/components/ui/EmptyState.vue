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
      class="relative mb-5 flex size-16 items-center justify-center rounded-2xl hub-icon-glow text-accent"
    >
      <component :is="icon" :size="30" />
      <div class="absolute inset-0 rounded-2xl animate-pulse-glow bg-accent/10 blur-xl -z-10" />
    </div>
    <h3 class="text-lg font-semibold text-text-primary">{{ title }}</h3>
    <p v-if="description" class="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">{{ description }}</p>
    <div v-if="$slots.action" class="mt-6">
      <slot name="action" />
    </div>
  </div>
</template>
