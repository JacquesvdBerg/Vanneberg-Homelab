<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Props {
  size?: ComponentSize
  variant?: 'default' | 'ghost' | 'outline' | 'glass'
  padding?: boolean
  interactive?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  padding: true,
  interactive: false,
})

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'rounded-lg',
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-2xl',
}

const variantClasses = {
  default: 'bg-surface-2/80 border border-white/[0.06] shadow-sm backdrop-blur-sm',
  ghost: 'bg-transparent',
  outline: 'bg-surface-1/50 border border-white/[0.04]',
  glass: 'hub-glass shadow-md',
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
      'relative overflow-hidden',
      sizeClasses[size],
      variantClasses[variant],
      padding && paddingClasses[size],
      interactive && 'hub-card-interactive cursor-pointer',
    )"
  >
    <slot />
  </div>
</template>
