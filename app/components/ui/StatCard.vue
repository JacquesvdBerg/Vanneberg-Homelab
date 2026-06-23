<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize, StatusVariant } from '#shared/types/ui'

interface Props {
  label: string
  value: string | number
  icon?: Component
  status?: StatusVariant
  metadata?: string
  trend?: string
}

withDefaults(defineProps<Props>(), {
  status: 'default',
})

const statusColors: Record<StatusVariant, string> = {
  default: 'text-accent',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
  muted: 'text-text-muted',
}
</script>

<template>
  <Card>
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0 flex-1">
        <p class="text-sm text-text-muted">{{ label }}</p>
        <p class="mt-1 text-2xl font-semibold text-text-primary">{{ value }}</p>
        <p v-if="metadata" class="mt-1 text-xs text-text-muted">{{ metadata }}</p>
        <p v-if="trend" class="mt-1 text-xs text-success">{{ trend }}</p>
      </div>
      <div
        v-if="icon"
        :class="cn('flex size-10 items-center justify-center rounded-lg bg-surface-3', statusColors[status])"
      >
        <component :is="icon" :size="20" />
      </div>
    </div>
  </Card>
</template>
