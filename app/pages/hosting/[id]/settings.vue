<script setup lang="ts">
import { Trash2 } from '@lucide/vue'
import type { HostingClient } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const clientId = computed(() => route.params.id as string)

const { client, refreshClient } = inject<{ client: Ref<HostingClient | null>, refreshClient: () => Promise<void> }>('hostingClient')!

const saving = ref(false)
const deleting = ref(false)

const form = ref({
  name: '',
  email: '',
  company: '',
  hosting_plan: '',
  monthly_amount: '',
  billing_day: '1',
  notes: '',
  active: true,
})

watch(client, (value) => {
  if (!value) return
  form.value = {
    name: value.name,
    email: value.email,
    company: value.company || '',
    hosting_plan: value.hosting_plan || '',
    monthly_amount: String(value.monthly_amount),
    billing_day: String(value.billing_day),
    notes: value.notes || '',
    active: value.active,
  }
}, { immediate: true })

async function save() {
  saving.value = true
  const payload = {
    name: form.value.name,
    email: form.value.email,
    company: form.value.company || null,
    hosting_plan: form.value.hosting_plan || null,
    monthly_amount: Number(form.value.monthly_amount),
    billing_day: Number(form.value.billing_day),
    notes: form.value.notes || null,
    active: form.value.active,
  }
  try {
    await $fetch(`/api/hosting-clients/${clientId.value}`, { method: 'PATCH', body: payload })
    await refreshClient()
  }
  finally {
    saving.value = false
  }
}

async function deleteClient() {
  if (!confirm('Delete this client and all their invoices? This cannot be undone.')) return
  deleting.value = true
  try {
    await $fetch(`/api/hosting-clients/${clientId.value}`, { method: 'DELETE' })
    await router.push('/hosting')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl">
    <Card padding variant="glass">
      <h2 class="mb-6 text-lg font-semibold text-text-primary">Client configuration</h2>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm text-text-secondary">Contact name</label>
          <Input v-model="form.name" placeholder="Jane Smith" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Email</label>
          <Input v-model="form.email" type="email" placeholder="client@company.co.za" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Company</label>
          <Input v-model="form.company" placeholder="Acme Corp" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Hosting plan</label>
          <Input v-model="form.hosting_plan" placeholder="Standard hosting" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Monthly amount (ZAR)</label>
          <Input v-model="form.monthly_amount" type="number" placeholder="450" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm text-text-secondary">Billing day (1–28)</label>
          <Input v-model="form.billing_day" type="number" min="1" max="28" />
        </div>
        <div class="sm:col-span-2">
          <label class="mb-1.5 block text-sm text-text-secondary">Notes</label>
          <Textarea v-model="form.notes" :rows="3" placeholder="Internal notes about this client…" />
        </div>
        <label class="flex items-center gap-2 text-sm text-text-secondary sm:col-span-2">
          <input v-model="form.active" type="checkbox" class="rounded border-border">
          Active client (include in monthly invoice generation)
        </label>
      </div>

      <div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        <Button variant="danger" :icon="Trash2" :loading="deleting" @click="deleteClient">
          Delete client
        </Button>
        <Button :loading="saving" @click="save">Save changes</Button>
      </div>
    </Card>

    <p v-if="client" class="mt-4 text-xs text-text-muted">
      Created {{ new Date(client.created_at).toLocaleDateString('en-ZA') }}
      · last updated {{ new Date(client.updated_at).toLocaleDateString('en-ZA') }}
    </p>
  </div>
</template>
