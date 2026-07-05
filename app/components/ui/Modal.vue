<script setup lang="ts">
import { X } from '@lucide/vue'

interface Props {
  open: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg'
}

withDefaults(defineProps<Props>(), {
  size: 'md',
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

function close() {
  emit('update:open', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-md" @click="close" />
        <Transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
          appear
        >
          <div
            v-if="open"
            :class="cn(
              'relative w-full rounded-2xl border border-white/[0.08] hub-glass-strong shadow-lg',
              sizeClasses[size],
            )"
          >
            <div class="absolute -inset-px rounded-2xl bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none" />
            <div v-if="title || $slots.header" class="relative flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
              <slot name="header">
                <h2 class="text-lg font-semibold text-text-primary">{{ title }}</h2>
              </slot>
              <button
                type="button"
                class="rounded-xl p-2 text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
                @click="close"
              >
                <X :size="18" />
              </button>
            </div>
            <div class="relative px-6 py-5">
              <slot />
            </div>
            <div v-if="$slots.footer" class="relative flex items-center justify-end gap-2 border-t border-white/[0.06] px-6 py-4">
              <slot name="footer" />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
