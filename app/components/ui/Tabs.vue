<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize } from '#shared/types/ui'

interface Tab {
  id: string
  label: string
  icon?: Component
  disabled?: boolean
}

interface Props {
  tabs: Tab[]
  modelValue: string
  size?: ComponentSize
}

withDefaults(defineProps<Props>(), {
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
}
</script>

<template>
  <div class="border-b border-border">
    <nav class="flex gap-1 -mb-px">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        :disabled="tab.disabled"
        :class="cn(
          'inline-flex items-center gap-2 px-4 py-2.5 font-medium border-b-2 transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          sizeClasses[size],
          modelValue === tab.id
            ? 'border-accent text-accent'
            : 'border-transparent text-text-muted hover:text-text-primary hover:border-border',
        )"
        @click="emit('update:modelValue', tab.id)"
      >
        <component :is="tab.icon" v-if="tab.icon" :size="16" />
        {{ tab.label }}
      </button>
    </nav>
  </div>
</template>
