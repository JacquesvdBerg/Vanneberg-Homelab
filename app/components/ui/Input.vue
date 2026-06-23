<script setup lang="ts">
import type { Component } from 'vue'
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

const props = withDefaults(defineProps<Props>(), {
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
  md: 'h-9 px-3 text-sm',
  lg: 'h-10 px-4 text-base',
}
</script>

<template>
  <div class="relative">
    <div v-if="icon" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
      <component :is="icon" :size="16" />
    </div>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled || loading"
      :class="cn(
        'w-full rounded-lg border bg-surface-2 text-text-primary placeholder:text-text-muted',
        'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50',
        'disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
        variant === 'filled' ? 'border-border-subtle' : 'border-border',
        icon ? 'pl-9' : '',
        sizeClasses[size],
      )"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
  </div>
</template>
