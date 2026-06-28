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
  primary: 'hub-btn-primary text-white',
  secondary: 'bg-white/[0.05] text-text-primary hover:bg-white/[0.08] border border-white/[0.08] shadow-sm',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-white/[0.05]',
  danger: 'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/20',
  outline: 'border border-white/[0.1] text-text-primary hover:bg-white/[0.05]',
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
      'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0',
      'disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]',
      sizeClasses[size],
      variantClasses[variant],
    )"
  >
    <Loader2 v-if="loading" :size="iconSizes[size]" class="animate-spin" />
    <component :is="icon" v-else-if="icon" :size="iconSizes[size]" />
    <slot />
  </button>
</template>
