<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Props {
  size?: ComponentSize
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  rows?: number
  modelValue?: string
}

withDefaults(defineProps<Props>(), {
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
  md: 'px-3 py-2 text-sm',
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
      'w-full rounded-lg border border-border bg-surface-2 text-text-primary placeholder:text-text-muted',
      'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50',
      'disabled:opacity-50 disabled:cursor-not-allowed transition-colors resize-y',
      sizeClasses[size],
    )"
    @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
  />
</template>
