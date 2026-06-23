<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Option {
  label: string
  value: string
  disabled?: boolean
}

interface Props {
  size?: ComponentSize
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  options: Option[]
  modelValue?: string
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  disabled: false,
  loading: false,
  placeholder: 'Select...',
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
  <select
    :value="modelValue"
    :disabled="disabled || loading"
    :class="cn(
      'w-full rounded-lg border border-border bg-surface-2 text-text-primary',
      'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50',
      'disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
      sizeClasses[size],
    )"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option value="" disabled>{{ placeholder }}</option>
    <option
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :disabled="option.disabled"
    >
      {{ option.label }}
    </option>
  </select>
</template>
