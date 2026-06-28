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
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  status: 'default',
  loading: false,
})

const statusColors: Record<StatusVariant, string> = {
  default: 'text-accent',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
  muted: 'text-text-muted',
}

const iconGlowClass: Record<StatusVariant, string> = {
  default: 'hub-icon-glow',
  success: 'hub-icon-glow-success',
  warning: 'hub-icon-glow-warning',
  danger: 'hub-icon-glow',
  info: 'hub-icon-glow-info',
  muted: 'hub-icon-glow',
}
</script>

<template>
  <Card interactive class="group overflow-hidden">
    <div class="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
      <div class="absolute -right-8 -top-8 size-32 rounded-full bg-accent/5 blur-2xl" />
    </div>
    <div class="relative flex items-start justify-between gap-4">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-medium uppercase tracking-wider text-text-muted">{{ label }}</p>
        <template v-if="loading">
          <Skeleton class="mt-2" width="4rem" height="2rem" />
          <Skeleton class="mt-2" width="6rem" height="0.75rem" />
        </template>
        <template v-else>
          <p class="mt-2 text-3xl font-bold tracking-tight text-text-primary">{{ value }}</p>
          <p v-if="metadata" class="mt-1.5 text-xs text-text-muted">{{ metadata }}</p>
          <p v-if="trend" class="mt-1 text-xs font-medium text-success">{{ trend }}</p>
        </template>
      </div>
      <div
        v-if="icon"
        :class="cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
          iconGlowClass[status],
          statusColors[status],
        )"
      >
        <component :is="icon" :size="20" />
      </div>
    </div>
  </Card>
</template>
