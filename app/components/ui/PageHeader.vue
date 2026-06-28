<script setup lang="ts">
interface Props {
  title: string
  description?: string
  metadata?: string
  hero?: boolean
}

defineProps<Props>()
</script>

<template>
  <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1
        :class="cn(
          'font-bold tracking-tight text-text-primary',
          hero ? 'text-3xl lg:text-4xl hub-gradient-text' : 'text-2xl',
        )"
      >
        {{ title }}
      </h1>
      <p v-if="description" class="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
        {{ description }}
      </p>
      <p v-if="metadata" class="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] font-mono text-text-muted">
        <span class="size-1.5 rounded-full bg-success shadow-[0_0_6px_1px] shadow-success/50" />
        {{ metadata }}
      </p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>
