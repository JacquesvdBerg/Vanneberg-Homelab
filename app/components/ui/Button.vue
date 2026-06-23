<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize, ComponentVariant } from '#shared/types/ui'
import { Loader2 } from '@lucide/vue'

interface Props {
  size?: ComponentSize
  variant?: ComponentVariant
  loading?: boolean
  disabled?: boolean
  icon?: Component
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'primary',
  loading: false,
  disabled: false,
  type: 'button',
})

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5',
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-10 px-5 text-base gap-2',
}

const variantClasses: Record<ComponentVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover shadow-sm',
  secondary: 'bg-surface-3 text-text-primary hover:bg-surface-4 border border-border',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-3',
  danger: 'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/20',
  outline: 'border border-border text-text-primary hover:bg-surface-3',
}

const iconSizes: Record<ComponentSize, number> = {
  xs: 14,
  sm: 14,
  md: 16,
  lg: 18,
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="cn(
      'inline-flex items-center justify-center font-medium rounded-lg transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
      'disabled:opacity-50 disabled:pointer-events-none',
      sizeClasses[size],
      variantClasses[variant],
    )"
  >
    <Loader2 v-if="loading" :size="iconSizes[size]" class="animate-spin" />
    <component :is="icon" v-else-if="icon" :size="iconSizes[size]" />
    <slot />
  </button>
</template>
