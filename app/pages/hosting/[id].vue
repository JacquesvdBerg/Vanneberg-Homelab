<script setup lang="ts">
import { ArrowLeft, LayoutDashboard, Settings } from '@lucide/vue'
import type { HostingClient } from '#shared/types/database'
import { formatHostingCurrency } from '#shared/utils/hosting'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const clientId = computed(() => route.params.id as string)

const { data: client, refresh: refreshClient, error } = await useFetch<HostingClient>(
  () => `/api/hosting-clients/${clientId.value}`,
  { key: () => `hosting-client-${clientId.value}` },
)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Client not found' })
}

provide('hostingClient', { client, refreshClient })

const tabs = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, to: `/hosting/${clientId.value}` },
  { id: 'settings', label: 'Configuration', icon: Settings, to: `/hosting/${clientId.value}/settings` },
]

const activeTab = computed(() =>
  route.path.endsWith('/settings') ? 'settings' : 'overview',
)

const displayName = computed(() => client.value?.company || client.value?.name || 'Client')
</script>

<template>
  <div v-if="client">
    <NuxtLink
      to="/hosting"
      class="mb-4 inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text-primary"
    >
      <ArrowLeft :size="16" />
      Back to hosting
    </NuxtLink>

    <PageHeader
      :title="displayName"
      :description="client.company ? client.name : undefined"
      :metadata="`${formatHostingCurrency(Number(client.monthly_amount))}/mo · ${client.hosting_plan || 'Hosting'} · bill on day ${client.billing_day}`"
    >
      <template #actions>
        <Badge :status="client.active ? 'success' : 'muted'" dot>{{ client.active ? 'Active' : 'Inactive' }}</Badge>
      </template>
    </PageHeader>

    <Tabs
      :model-value="activeTab"
      :tabs="tabs.map(t => ({ id: t.id, label: t.label, icon: t.icon }))"
      class="mb-6"
      @update:model-value="(id) => {
        const tab = tabs.find(t => t.id === id)
        if (tab) navigateTo(tab.to)
      }"
    />

    <NuxtPage />
  </div>
</template>
