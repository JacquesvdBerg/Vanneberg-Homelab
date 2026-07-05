import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, HostingClient, Invoice } from '#shared/types/database'
import { currentBillingPeriod, formatBillingPeriod, formatHostingCurrency } from '#shared/utils/hosting'

export { currentBillingPeriod, formatBillingPeriod }
export const formatCurrency = formatHostingCurrency

export function billingDayForDate(date = new Date()): number {
  return Math.min(date.getDate(), 28)
}

export function dueDateForPeriod(period: string, billingDay: number): string {
  const [year, month] = period.split('-').map(Number)
  const day = Math.min(billingDay, 28)
  const due = new Date(year, month - 1, day)
  due.setDate(due.getDate() + 14)
  return due.toISOString().split('T')[0]
}

export function buildInvoiceEmailDraft(client: HostingClient, invoice: Invoice) {
  const periodLabel = formatBillingPeriod(invoice.period)
  const amount = formatCurrency(Number(invoice.amount))
  const dueDate = invoice.due_date
    ? new Date(invoice.due_date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'upon receipt'
  const firstName = client.name.split(' ')[0]

  return {
    sender: 'VisionLink Billing',
    subject: `VisionLink hosting invoice — ${periodLabel}`,
    summary: `To: ${client.email} · ${client.company || client.name} · ${amount} · due ${dueDate}`,
    draft_reply: `Hi ${firstName},

Hope you're well.

Please find your VisionLink hosting invoice for ${periodLabel}.

Amount due: ${amount}
Due date: ${dueDate}
Plan: ${client.hosting_plan || 'Hosting'}

Payment details can be added here before sending.

Thank you,
VisionLink
Jacques Vanneberg`,
    status: 'pending' as const,
  }
}

export async function submitInvoiceForApproval(
  supabase: SupabaseClient<Database>,
  userId: string,
  invoiceId: string,
) {
  const { data: invoiceRow, error: invoiceError } = await supabase
    .from('invoices')
    .select('*, client:hosting_clients(*)')
    .eq('id', invoiceId)
    .eq('user_id', userId)
    .single()

  if (invoiceError || !invoiceRow) {
    throw createError({ statusCode: 404, statusMessage: 'Invoice not found' })
  }

  const invoice = invoiceRow as Invoice & { client: HostingClient }
  if (!invoice.client) {
    throw createError({ statusCode: 500, statusMessage: 'Client data missing for invoice' })
  }

  if (invoice.email_approval_id) {
    return { invoice, emailApproval: null, skipped: true as const }
  }

  if (!['draft', 'overdue'].includes(invoice.status)) {
    throw createError({ statusCode: 400, statusMessage: `Cannot submit invoice with status "${invoice.status}"` })
  }

  const draft = buildInvoiceEmailDraft(invoice.client, invoice)

  const { data: approval, error: approvalError } = await supabase
    .from('email_approvals')
    .insert({ ...draft, user_id: userId })
    .select()
    .single()

  if (approvalError) throw createError({ statusCode: 500, statusMessage: approvalError.message })

  const { data: updated, error: updateError } = await supabase
    .from('invoices')
    .update({
      status: 'pending_approval',
      email_approval_id: approval!.id,
    })
    .eq('id', invoiceId)
    .eq('user_id', userId)
    .select('*, client:hosting_clients(*)')
    .single()

  if (updateError) throw createError({ statusCode: 500, statusMessage: updateError.message })

  return { invoice: updated, emailApproval: approval, skipped: false as const }
}
