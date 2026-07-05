<script setup lang="ts">
import { ApiReference } from '@scalar/api-reference'
import '@scalar/api-reference/style.css'

definePageMeta({
  layout: false,
})

useHead({
  title: 'API Reference — Vanneberg Hub',
  meta: [
    { name: 'description', content: 'Interactive OpenAPI documentation for the Vanneberg Hub REST API.' },
  ],
})

const configuration = {
  url: '/openapi.yaml',
  theme: 'saturn',
  darkMode: true,
  layout: 'modern',
  metaData: {
    title: 'Vanneberg Hub API',
    description: 'REST API for tasks, notes, email approvals, automation events, and homelab services.',
  },
}
</script>

<template>
  <ClientOnly>
    <ApiReference :configuration="configuration" class="min-h-screen" />
    <template #fallback>
      <div class="flex min-h-screen items-center justify-center bg-surface-0 text-text-muted">
        Loading API docs…
      </div>
    </template>
  </ClientOnly>
</template>
