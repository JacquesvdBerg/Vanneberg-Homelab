<script setup lang="ts">
import type { ComponentSize, StatusVariant } from '#shared/types/ui'

interface Props {
  size?: ComponentSize
  status?: StatusVariant
  dot?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm',
  status: 'default',
  dot: false,
})

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'px-1.5 py-0.5 text-[10px]',
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-sm',
}

const statusClasses: Record<StatusVariant, string> = {
  default: 'bg-surface-3 text-text-secondary border-border',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/10 text-warning border-warning/20',
  danger: 'bg-danger/10 text-danger border-danger/20',
  info: 'bg-info/10 text-info border-info/20',
  muted: 'bg-surface-2 text-text-muted border-border-subtle',
}
</script>

<template>
  <span
    :class="cn(
      'inline-flex items-center gap-1.5 font-medium rounded-md border',
      sizeClasses[size],
      statusClasses[status],
    )"
  >
    <span v-if="dot" class="size-1.5 rounded-full bg-current" />
    <slot />
  </span>
</template>
