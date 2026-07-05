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
  name?: string
  autocomplete?: string
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  disabled: false,
  loading: false,
  type: 'text',
})

const model = defineModel<string | number>({ default: '' })

const emit = defineEmits<{
  change: [value: string]
}>()

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'h-7 px-2 text-xs',
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-11 px-4 text-base',
}

function syncValue(event: Event) {
  const value = (event.target as HTMLInputElement).value
  model.value = value
  emit('change', value)
}
</script>

<template>
  <div class="relative">
    <div v-if="icon" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
      <component :is="icon" :size="16" />
    </div>
    <input
      :id="id"
      :name="name"
      :type="type"
      :value="model"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled || loading"
      :class="cn(
        'w-full rounded-xl border bg-surface-2/60 text-text-primary placeholder:text-text-muted backdrop-blur-sm',
        'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 focus:bg-surface-2/80',
        'disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
        variant === 'filled' ? 'border-white/[0.04]' : 'border-white/[0.08]',
        icon ? 'pl-10' : '',
        sizeClasses[size],
      )"
      @input="syncValue"
      @change="syncValue"
    >
  </div>
</template>
