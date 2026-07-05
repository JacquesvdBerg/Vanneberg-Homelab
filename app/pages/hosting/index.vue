<script setup lang="ts">
import { Plus, Trash2, Users, Receipt, Send, Check, Calendar, ChevronRight } from '@lucide/vue'
import type { HostingClient, InvoiceWithClient } from '#shared/types/database'
import {
  currentBillingPeriod,
  formatBillingPeriod,
  formatHostingCurrency,
  invoiceStatusBadge,
} from '#shared/utils/hosting'

definePageMeta({ middleware: 'auth' })

const tab = ref('invoices')
const { data: clients, refresh: refreshClients, pending: clientsPending } = await useFetch<HostingClient[]>('/api/hosting-clients')
const { data: invoices, refresh: refreshInvoices, pending: invoicesPending } = await useFetch<InvoiceWithClient[]>('/api/invoices')

const showClientModal = ref(false)
const savingClient = ref(false)
const generating = ref(false)
const actingInvoiceId = ref<string | null>(null)

const clientForm = ref({
  name: '',
  email: '',
  company: '',
  hosting_plan: '',
  monthly_amount: '',
  billing_day: '1',
  notes: '',
  active: true,
})

const currentPeriod = computed(() => currentBillingPeriod())

function openCreateClient() {
  clientForm.value = { name: '', email: '', company: '', hosting_plan: '', monthly_amount: '', billing_day: '1', notes: '', active: true }
  showClientModal.value = true
}

async function saveClient() {
  savingClient.value = true
  const payload = {
    name: clientForm.value.name,
    email: clientForm.value.email,
    company: clientForm.value.company || null,
    hosting_plan: clientForm.value.hosting_plan || null,
    monthly_amount: Number(clientForm.value.monthly_amount),
    billing_day: Number(clientForm.value.billing_day),
    notes: clientForm.value.notes || null,
    active: clientForm.value.active,
  }
  try {
    await $fetch('/api/hosting-clients', { method: 'POST', body: payload })
    showClientModal.value = false
    await refreshClients()
  }
  finally {
    savingClient.value = false
  }
}

async function generateInvoices() {
  generating.value = true
  try {
    const result = await $fetch<{ count: number, message?: string }>('/api/invoices/generate', {
      method: 'POST',
      body: { period: currentPeriod.value },
    })
    await refreshInvoices()
    if (result.count === 0) alert(result.message || 'No new invoices created')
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

const unpaidTotal = computed(() =>
  (invoices.value ?? [])
    .filter(i => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.amount), 0),
)
</script>

<template>
  <div>
    <PageHeader
      hero
      title="VisionLink Hosting"
      description="Manage hosting clients, monthly invoices, and email approvals"
    >
      <template #actions>
        <Button variant="secondary" :icon="Calendar" :loading="generating" @click="generateInvoices">
          Generate {{ formatBillingPeriod(currentPeriod) }}
        </Button>
        <Button :icon="Plus" @click="openCreateClient">Add Client</Button>
      </template>
    </PageHeader>

    <section class="mb-6 grid gap-4 sm:grid-cols-3">
      <StatCard label="Active Clients" :value="clients?.filter(c => c.active).length ?? 0" :icon="Users" status="info" :metadata="`${clients?.length ?? 0} total`" :loading="clientsPending" />
      <StatCard label="Unpaid Invoices" :value="invoices?.filter(i => i.status === 'sent' || i.status === 'overdue').length ?? 0" :icon="Receipt" status="warning" :metadata="formatHostingCurrency(unpaidTotal)" :loading="invoicesPending" />
      <StatCard label="Draft / Pending" :value="invoices?.filter(i => i.status === 'draft' || i.status === 'pending_approval').length ?? 0" :icon="Send" status="default" metadata="Ready to send" :loading="invoicesPending" />
    </section>

    <Tabs
      v-model="tab"
      :tabs="[
        { id: 'invoices', label: 'Invoices', icon: Receipt },
        { id: 'clients', label: 'Clients', icon: Users },
      ]"
      class="mb-6"
    />

    <!-- Invoices -->
    <div v-if="tab === 'invoices'">
      <div v-if="invoicesPending" class="text-text-muted">Loading invoices…</div>
      <div v-else-if="invoices?.length" class="space-y-2">
        <Card v-for="invoice in invoices" :key="invoice.id" padding variant="glass">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <NuxtLink
                  v-if="invoice.client_id"
                  :to="`/hosting/${invoice.client_id}`"
                  class="font-medium text-text-primary hover:text-accent"
                >
                  {{ invoice.client?.company || invoice.client?.name || 'Client' }}
                </NuxtLink>
                <h3 v-else class="font-medium text-text-primary">
                  {{ invoice.client?.company || invoice.client?.name || 'Client' }}
                </h3>
                <Badge :status="invoiceStatusBadge(invoice.status)">{{ invoice.status.replace('_', ' ') }}</Badge>
              </div>
              <p class="mt-1 text-sm text-text-muted">
                {{ formatBillingPeriod(invoice.period) }} · {{ formatHostingCurrency(Number(invoice.amount)) }}
                <span v-if="invoice.due_date"> · due {{ new Date(invoice.due_date).toLocaleDateString('en-ZA') }}</span>
              </p>
              <p v-if="invoice.client?.email" class="mt-0.5 text-xs text-text-muted">{{ invoice.client.email }}</p>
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
        description="Add hosting clients, then generate this month's invoices"
        :icon="Receipt"
      >
        <template #action>
          <Button :icon="Calendar" :loading="generating" @click="generateInvoices">Generate invoices</Button>
        </template>
      </EmptyState>
    </div>

    <!-- Clients -->
    <div v-else>
      <div v-if="clientsPending" class="text-text-muted">Loading clients…</div>
      <div v-else-if="clients?.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="client in clients"
          :key="client.id"
          :to="`/hosting/${client.id}`"
          class="block"
        >
          <Card padding variant="glass" interactive class="h-full">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="font-medium text-text-primary">{{ client.company || client.name }}</h3>
                  <Badge :status="client.active ? 'success' : 'muted'" dot>{{ client.active ? 'active' : 'inactive' }}</Badge>
                </div>
                <p class="mt-1 text-sm text-text-muted">{{ client.name }}</p>
                <p class="text-sm text-text-muted">{{ client.email }}</p>
                <p class="mt-2 text-lg font-semibold text-text-primary">{{ formatHostingCurrency(Number(client.monthly_amount)) }}/mo</p>
                <p class="text-xs text-text-muted">{{ client.hosting_plan || 'Hosting' }} · bill on day {{ client.billing_day }}</p>
              </div>
              <ChevronRight :size="18" class="shrink-0 text-text-muted" />
            </div>
          </Card>
        </NuxtLink>
      </div>
      <EmptyState v-else title="No hosting clients" description="Add your VisionLink website hosting clients" :icon="Users">
        <template #action>
          <Button :icon="Plus" @click="openCreateClient">Add Client</Button>
        </template>
      </EmptyState>
    </div>

    <Modal v-model:open="showClientModal" title="Add Client" size="lg">
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm text-text-secondary">Contact name</label>
          <Input v-model="clientForm.name" placeholder="Jane Smith" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Email</label>
          <Input v-model="clientForm.email" type="email" placeholder="client@company.co.za" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Company</label>
          <Input v-model="clientForm.company" placeholder="Acme Corp" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Hosting plan</label>
          <Input v-model="clientForm.hosting_plan" placeholder="Standard hosting" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Monthly amount (ZAR)</label>
          <Input v-model="clientForm.monthly_amount" type="number" placeholder="450" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Billing day (1–28)</label>
          <Input v-model="clientForm.billing_day" type="number" min="1" max="28" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm text-text-secondary">Notes</label>
          <Textarea v-model="clientForm.notes" :rows="2" />
        </div>
        <label class="flex items-center gap-2 text-sm text-text-secondary sm:col-span-2">
          <input v-model="clientForm.active" type="checkbox" class="rounded border-border">
          Active client (include in invoice generation)
        </label>
      </div>
      <template #footer>
        <Button variant="ghost" @click="showClientModal = false">Cancel</Button>
        <Button :loading="savingClient" @click="saveClient">Add</Button>
      </template>
    </Modal>
  </div>
</template>
