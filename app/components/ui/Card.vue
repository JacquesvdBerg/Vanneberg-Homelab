<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Props {
  size?: ComponentSize
  variant?: 'default' | 'ghost' | 'outline'
  padding?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  padding: true,
})

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'rounded-md',
  sm: 'rounded-lg',
  md: 'rounded-xl',
  lg: 'rounded-xl',
}

const variantClasses = {
  default: 'bg-surface-2 border border-border shadow-sm',
  ghost: 'bg-transparent',
  outline: 'bg-surface-1 border border-border-subtle',
}

const paddingClasses: Record<ComponentSize, string> = {
  xs: 'p-3',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}
</script>

<template>
  <div
    :class="cn(
      sizeClasses[size],
      variantClasses[variant],
      padding && paddingClasses[size],
    )"
  >
    <slot />
  </div>
</template>
