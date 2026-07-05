<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize } from '#shared/types/ui'
import { ChevronDown } from '@lucide/vue'

interface DropdownItem {
  id: string
  label: string
  icon?: Component
  disabled?: boolean
  danger?: boolean
}

interface Props {
  items: DropdownItem[]
  size?: ComponentSize
  align?: 'left' | 'right'
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  align: 'right',
})

const emit = defineEmits<{
  select: [id: string]
}>()

const open = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

const sizeClasses: Record<ComponentSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
}

function toggle() {
  open.value = !open.value
}

function selectItem(id: string) {
  emit('select', id)
  open.value = false
}

function onClickOutside(event: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))
</script>

<template>
  <div ref="dropdownRef" class="relative inline-block">
    <button
      type="button"
      :class="cn(
        'inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2',
        'text-text-primary transition-all hover:bg-white/[0.08]',
        sizeClasses[size],
      )"
      @click.stop="toggle"
    >
      <slot />
      <ChevronDown :size="14" :class="cn('text-text-muted transition-transform', open && 'rotate-180')" />
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open"
        :class="cn(
          'absolute z-50 mt-2 min-w-48 overflow-hidden rounded-xl border border-white/[0.08] hub-glass-strong py-1 shadow-lg',
          align === 'right' ? 'right-0' : 'left-0',
        )"
      >
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          :disabled="item.disabled"
          :class="cn(
            'flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            item.danger
              ? 'text-danger hover:bg-danger/10'
              : 'text-text-primary hover:bg-white/[0.06]',
            sizeClasses[size],
          )"
          @click="selectItem(item.id)"
        >
          <component :is="item.icon" v-if="item.icon" :size="16" />
          {{ item.label }}
        </button>
      </div>
    </Transition>
  </div>
</template>
