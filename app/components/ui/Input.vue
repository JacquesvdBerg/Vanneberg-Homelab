<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Props {
  size?: ComponentSize
  variant?: 'default' | 'filled'
  disabled?: boolean
  loading?: boolean
  icon?: Component
  type?: string
  placeholder?: string
  modelValue?: string | number
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  disabled: false,
  loading: false,
  type: 'text',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'h-7 px-2 text-xs',
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-11 px-4 text-base',
}
</script>

<template>
  <div class="relative">
    <div v-if="icon" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
      <component :is="icon" :size="16" />
    </div>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled || loading"
      :class="cn(
        'w-full rounded-xl border bg-surface-2/60 text-text-primary placeholder:text-text-muted backdrop-blur-sm',
        'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 focus:bg-surface-2/80',
        'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
        variant === 'filled' ? 'border-white/[0.04]' : 'border-white/[0.08]',
        icon ? 'pl-10' : '',
        sizeClasses[size],
      )"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
  </div>
</template>
