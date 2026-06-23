<script setup lang="ts">
import type { ComponentSize } from '#shared/types/ui'

interface Props {
  name?: string
  email?: string
  src?: string
  size?: ComponentSize
  status?: 'online' | 'offline' | 'away'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
})

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-11 text-base',
}

const initials = computed(() => {
  if (props.name) {
    return props.name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }
  return '?'
})

const statusColors = {
  online: 'bg-success',
  offline: 'bg-text-muted',
  away: 'bg-warning',
}
</script>

<template>
  <div class="relative inline-flex">
    <img
      v-if="src"
      :src="src"
      :alt="name || 'Avatar'"
      :class="cn('rounded-full object-cover', sizeClasses[size])"
    >
    <div
      v-else
      :class="cn(
        'flex items-center justify-center rounded-full bg-accent-muted text-accent-hover font-medium',
        sizeClasses[size],
      )"
    >
      {{ initials }}
    </div>
    <span
      v-if="status"
      :class="cn(
        'absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-surface-1',
        statusColors[status],
      )"
    />
  </div>
</template>
