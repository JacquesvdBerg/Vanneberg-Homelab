<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Option {
  label: string
  value: string
  disabled?: boolean
}

withDefaults(defineProps<{
  size?: ComponentSize
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  options: Option[]
  modelValue?: string
}>(), {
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
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-11 px-4 text-base',
}
</script>

<template>
  <select
    :value="modelValue"
    :disabled="disabled || loading"
    :class="cn(
      'w-full rounded-xl border border-white/[0.08] bg-surface-2/60 text-text-primary backdrop-blur-sm',
      'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40',
      'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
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
