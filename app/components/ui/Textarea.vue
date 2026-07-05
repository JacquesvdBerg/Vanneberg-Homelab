<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

withDefaults(defineProps<{
  size?: ComponentSize
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  rows?: number
  modelValue?: string
}>(), {
  size: 'md',
  disabled: false,
  loading: false,
  rows: 4,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'px-2 py-1.5 text-xs',
  sm: 'px-3 py-2 text-sm',
  md: 'px-3.5 py-2.5 text-sm',
  lg: 'px-4 py-3 text-base',
}
</script>

<template>
  <textarea
    :value="modelValue"
    :placeholder="placeholder"
    :rows="rows"
    :disabled="disabled || loading"
    :class="cn(
      'w-full rounded-xl border border-white/[0.08] bg-surface-2/60 text-text-primary placeholder:text-text-muted backdrop-blur-sm',
      'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 focus:bg-surface-2/80',
      'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 resize-y',
      sizeClasses[size],
    )"
    @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
  />
</template>
