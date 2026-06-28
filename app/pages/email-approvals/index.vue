<script setup lang="ts">
import { Check, X, Send } from '@lucide/vue'
import type { EmailApproval } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: approvals, refresh, pending } = await useFetch<EmailApproval[]>('/api/email-approvals')
const selected = ref<EmailApproval | null>(null)
const draftReply = ref('')
const saving = ref(false)

function selectApproval(approval: EmailApproval) {
  selected.value = approval
  draftReply.value = approval.draft_reply || ''
}

async function updateStatus(status: string) {
  if (!selected.value) return
  saving.value = true
  try {
    await $fetch(`/api/email-approvals/${selected.value.id}`, {
      method: 'PATCH',
      body: { status, draft_reply: draftReply.value },
    })
    await refresh()
    const updated = approvals.value?.find(a => a.id === selected.value?.id)
    if (updated) selected.value = updated
  }
  finally {
    saving.value = false
  }
}

const columns = [
  { key: 'sender', label: 'Sender' },
  { key: 'subject', label: 'Subject' },
  { key: 'status', label: 'Status' },
  { key: 'created_at', label: 'Received' },
]

function statusBadge(status: string) {
  const map: Record<string, 'warning' | 'success' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    sent: 'info',
  }
  return map[status] || 'muted'
}
</script>

<template>
  <div>
    <PageHeader
      hero
      title="Email Approvals"
      description="Review and approve automated email drafts from n8n"
    />

    <div class="grid gap-6 lg:grid-cols-2">
      <DataTable
        :columns="columns"
        :rows="(approvals || []).map(a => ({ ...a, created_at: new Date(a.created_at).toLocaleDateString() }))"
        :loading="pending"
        empty-title="No pending emails"
        empty-description="Email approvals from n8n will appear here"
      >
        <template #cell-subject="{ row }">
          <button
            type="button"
            class="text-left text-text-primary hover:text-accent"
            @click="selectApproval(row as EmailApproval)"
          >
            {{ (row as EmailApproval).subject }}
          </button>
        </template>
        <template #cell-status="{ value }">
          <Badge :status="statusBadge(String(value))">{{ value }}</Badge>
        </template>
      </DataTable>

      <Card v-if="selected" padding>
        <h3 class="font-medium text-text-primary">{{ selected.subject }}</h3>
        <p class="mt-1 text-sm text-text-muted">From: {{ selected.sender }}</p>
        <div v-if="selected.summary" class="mt-4 rounded-lg bg-surface-3 p-3">
          <p class="text-xs font-medium text-text-muted mb-1">Summary</p>
          <p class="text-sm text-text-secondary">{{ selected.summary }}</p>
        </div>
        <div class="mt-4">
          <label class="mb-1.5 block text-sm text-text-secondary">Draft Reply</label>
          <Textarea v-model="draftReply" :rows="8" />
        </div>
        <div class="mt-4 flex gap-2">
          <Button :icon="Check" :loading="saving" @click="updateStatus('approved')">Approve</Button>
          <Button variant="secondary" :icon="Send" :loading="saving" @click="updateStatus('sent')">Send</Button>
          <Button variant="danger" :icon="X" :loading="saving" @click="updateStatus('rejected')">Reject</Button>
        </div>
      </Card>
      <Card v-else padding>
        <EmptyState
          title="Select an email"
          description="Choose an email from the list to review and approve"
        />
      </Card>
    </div>
  </div>
</template>
