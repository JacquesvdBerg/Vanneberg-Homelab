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
  sm: 'px-2.5 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-3.5 py-1.5 text-sm',
}

const statusClasses: Record<StatusVariant, string> = {
  default: 'bg-white/[0.06] text-text-secondary border-white/[0.08]',
  success: 'bg-success/10 text-success border-success/20 shadow-[0_0_12px_-4px] shadow-success/30',
  warning: 'bg-warning/10 text-warning border-warning/20 shadow-[0_0_12px_-4px] shadow-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/20 shadow-[0_0_12px_-4px] shadow-danger/30',
  info: 'bg-info/10 text-info border-info/20 shadow-[0_0_12px_-4px] shadow-info/30',
  muted: 'bg-surface-3/50 text-text-muted border-white/[0.04]',
}
</script>

<template>
  <span
    :class="cn(
      'inline-flex items-center gap-1.5 font-medium rounded-lg border backdrop-blur-sm',
      sizeClasses[size],
      statusClasses[status],
    )"
  >
    <span
      v-if="dot"
      class="size-1.5 rounded-full bg-current shadow-[0_0_6px_1px] shadow-current/50"
    />
    <slot />
  </span>
</template>
