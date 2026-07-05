<script setup lang="ts">
import { Plus } from '@lucide/vue'
import type { AutomationEvent } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: events, refresh, pending } = await useFetch<AutomationEvent[]>('/api/events')

const columns = [
  { key: 'created_at', label: 'Time' },
  { key: 'source', label: 'Source' },
  { key: 'type', label: 'Type' },
  { key: 'title', label: 'Title' },
  { key: 'message', label: 'Message' },
]

const formattedEvents = computed(() =>
  (events.value || []).map(e => ({
    ...e,
    created_at: new Date(e.created_at).toLocaleString(),
    message: e.message ? (e.message.length > 80 ? e.message.slice(0, 80) + '…' : e.message) : '—',
  })),
)
</script>

<template>
  <div>
    <PageHeader
      hero
      title="Automation Events"
      description="Events from n8n and other automation sources"
      metadata="POST /api/events"
    />

    <DataTable
      :columns="columns"
      :rows="formattedEvents"
      :loading="pending"
      empty-title="No automation events"
      empty-description="Events from n8n workflows will appear here"
    >
      <template #cell-source="{ value }">
        <Badge status="info">{{ value }}</Badge>
      </template>
      <template #cell-type="{ value }">
        <Badge status="muted">{{ value }}</Badge>
      </template>
    </DataTable>
  </div>
</template>
