<script setup lang="ts">
import { Calendar, Check, Mail, Receipt, Send, Trash2 } from '@lucide/vue'
import type { HostingClient, InvoiceWithClient } from '#shared/types/database'
import {
  currentBillingPeriod,
  formatBillingPeriod,
  formatHostingCurrency,
  invoiceStatusBadge,
} from '#shared/utils/hosting'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const clientId = computed(() => route.params.id as string)

const { client } = inject<{ client: Ref<HostingClient | null>, refreshClient: () => Promise<void> }>('hostingClient')!

const { data: invoices, refresh: refreshInvoices, pending: invoicesPending } = await useFetch<InvoiceWithClient[]>(
  () => `/api/invoices?client_id=${clientId.value}`,
  { key: () => `hosting-client-invoices-${clientId.value}` },
)

const generating = ref(false)
const actingInvoiceId = ref<string | null>(null)

const currentPeriod = computed(() => currentBillingPeriod())

const stats = computed(() => {
  const list = invoices.value ?? []
  const unpaid = list.filter(i => i.status === 'sent' || i.status === 'overdue')
  const paid = list.filter(i => i.status === 'paid')
  return {
    total: list.length,
    unpaidCount: unpaid.length,
    unpaidTotal: unpaid.reduce((sum, i) => sum + Number(i.amount), 0),
    paidCount: paid.length,
    paidTotal: paid.reduce((sum, i) => sum + Number(i.amount), 0),
    draftCount: list.filter(i => i.status === 'draft' || i.status === 'pending_approval').length,
  }
})

async function generateInvoice() {
  generating.value = true
  try {
    const result = await $fetch<{ count: number, message?: string }>('/api/invoices/generate', {
      method: 'POST',
      body: { period: currentPeriod.value, client_id: clientId.value },
    })
    await refreshInvoices()
    if (result.count === 0) alert(result.message || 'Invoice already exists for this period')
  }
  finally {
    generating.value = false
  }
}

async function submitForApproval(invoice: InvoiceWithClient) {
  actingInvoiceId.value = invoice.id
  try {
    await $fetch(`/api/invoices/${invoice.id}/submit-for-approval`, { method: 'POST' })
    await refreshInvoices()
  }
  finally {
    actingInvoiceId.value = null
  }
}

async function markPaid(invoice: InvoiceWithClient) {
  actingInvoiceId.value = invoice.id
  try {
    await $fetch(`/api/invoices/${invoice.id}/mark-paid`, { method: 'POST' })
    await refreshInvoices()
  }
  finally {
    actingInvoiceId.value = null
  }
}

async function deleteInvoice(id: string) {
  if (!confirm('Delete this invoice?')) return
  await $fetch(`/api/invoices/${id}`, { method: 'DELETE' })
  await refreshInvoices()
}
</script>

<template>
  <div>
    <section class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Total Invoices" :value="stats.total" :icon="Receipt" :loading="invoicesPending" />
      <StatCard
        label="Unpaid"
        :value="stats.unpaidCount"
        :icon="Receipt"
        status="warning"
        :metadata="formatHostingCurrency(stats.unpaidTotal)"
        :loading="invoicesPending"
      />
      <StatCard
        label="Paid (lifetime)"
        :value="stats.paidCount"
        :icon="Check"
        status="success"
        :metadata="formatHostingCurrency(stats.paidTotal)"
        :loading="invoicesPending"
      />
      <StatCard label="Draft / Pending" :value="stats.draftCount" :icon="Send" metadata="Ready to send" :loading="invoicesPending" />
    </section>

    <Card padding variant="glass" class="mb-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 class="font-medium text-text-primary">Contact</h3>
          <p class="mt-1 text-sm text-text-muted">{{ client?.name }}</p>
          <a :href="`mailto:${client?.email}`" class="mt-0.5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
            <Mail :size="14" />
            {{ client?.email }}
          </a>
          <p v-if="client?.notes" class="mt-3 text-sm text-text-secondary">{{ client.notes }}</p>
        </div>
        <Button :icon="Calendar" :loading="generating" @click="generateInvoice">
          Generate {{ formatBillingPeriod(currentPeriod) }}
        </Button>
      </div>
    </Card>

    <h2 class="mb-4 text-lg font-semibold text-text-primary">Invoices</h2>

    <div v-if="invoicesPending" class="text-text-muted">Loading invoices…</div>
    <div v-else-if="invoices?.length" class="space-y-2">
      <Card v-for="invoice in invoices" :key="invoice.id" padding variant="glass">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-medium text-text-primary">{{ formatBillingPeriod(invoice.period) }}</h3>
              <Badge :status="invoiceStatusBadge(invoice.status)">{{ invoice.status.replace('_', ' ') }}</Badge>
            </div>
            <p class="mt-1 text-sm text-text-muted">
              {{ formatHostingCurrency(Number(invoice.amount)) }}
              <span v-if="invoice.due_date"> · due {{ new Date(invoice.due_date).toLocaleDateString('en-ZA') }}</span>
              <span v-if="invoice.paid_at"> · paid {{ new Date(invoice.paid_at).toLocaleDateString('en-ZA') }}</span>
            </p>
            <p v-if="invoice.notes" class="mt-1 text-xs text-text-muted">{{ invoice.notes }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <Button
              v-if="invoice.status === 'draft' || invoice.status === 'overdue'"
              size="sm"
              :icon="Send"
              :loading="actingInvoiceId === invoice.id"
              @click="submitForApproval(invoice)"
            >
              Queue for approval
            </Button>
            <NuxtLink v-if="invoice.status === 'pending_approval'" to="/email-approvals">
              <Button size="sm" variant="secondary">Review email</Button>
            </NuxtLink>
            <Button
              v-if="invoice.status === 'sent' || invoice.status === 'overdue'"
              size="sm"
              variant="secondary"
              :icon="Check"
              :loading="actingInvoiceId === invoice.id"
              @click="markPaid(invoice)"
            >
              Mark paid
            </Button>
            <Button
              v-if="invoice.status === 'draft'"
              size="xs"
              variant="ghost"
              :icon="Trash2"
              @click="deleteInvoice(invoice.id)"
            />
          </div>
        </div>
      </Card>
    </div>
    <EmptyState
      v-else
      title="No invoices yet"
      :description="`Generate ${formatBillingPeriod(currentPeriod)} for this client`"
      :icon="Receipt"
    >
      <template #action>
        <Button :icon="Calendar" :loading="generating" @click="generateInvoice">Generate invoice</Button>
      </template>
    </EmptyState>
  </div>
</template>
