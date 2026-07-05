import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, HostingClient, InvoiceWithClient } from '#shared/types/database'
import { formatBillingPeriod } from '#shared/utils/hosting'
import { billingDayForDate, currentBillingPeriod, dueDateForPeriod, submitInvoiceForApproval } from './invoicing'
import { createNotification, logAutomationEvent } from './notifications'

export interface BillingCycleOptions {
  period?: string
  autoSubmitForApproval?: boolean
  dryRun?: boolean
  billingDay?: number
}

export interface BillingCycleResult {
  period: string
  billingDay: number
  dryRun: boolean
  created: InvoiceWithClient[]
  submitted: InvoiceWithClient[]
  skipped: { clientId: string, reason: string }[]
  overdueMarked: number
}

export async function markOverdueInvoices(
  supabase: SupabaseClient<Database>,
  userId: string,
  today: string,
) {
  const { data, error } = await supabase
    .from('invoices')
    .update({ status: 'overdue' })
    .eq('user_id', userId)
    .eq('status', 'sent')
    .lt('due_date', today)
    .select('id, client_id, period, amount, due_date')

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data ?? []
}

export async function runBillingCycle(
  supabase: SupabaseClient<Database>,
  userId: string,
  options: BillingCycleOptions = {},
): Promise<BillingCycleResult> {
  const now = new Date()
  const period = options.period ?? currentBillingPeriod(now)
  const billingDay = options.billingDay ?? billingDayForDate(now)
  const autoSubmit = options.autoSubmitForApproval ?? true
  const dryRun = options.dryRun ?? false
  const today = now.toISOString().split('T')[0]

  const overdueRows = dryRun
    ? []
    : await markOverdueInvoices(supabase, userId, today)

  const { data: dueClients, error: clientsError } = await supabase
    .from('hosting_clients')
    .select('*')
    .eq('user_id', userId)
    .eq('active', true)
    .eq('billing_day', billingDay)

  if (clientsError) throw createError({ statusCode: 500, statusMessage: clientsError.message })

  const clients = (dueClients ?? []) as HostingClient[]
  const skipped: BillingCycleResult['skipped'] = []
  const created: InvoiceWithClient[] = []
  const submitted: InvoiceWithClient[] = []

  if (!clients.length) {
    return {
      period,
      billingDay,
      dryRun,
      created,
      submitted,
      skipped,
      overdueMarked: overdueRows.length,
    }
  }

  const { data: existingInvoices, error: existingError } = await supabase
    .from('invoices')
    .select('client_id')
    .eq('user_id', userId)
    .eq('period', period)
    .in('client_id', clients.map(c => c.id))

  if (existingError) throw createError({ statusCode: 500, statusMessage: existingError.message })

  const existingClientIds = new Set((existingInvoices ?? []).map(row => row.client_id))
  const toCreate = clients.filter((client) => {
    if (existingClientIds.has(client.id)) {
      skipped.push({ clientId: client.id, reason: 'invoice_exists' })
      return false
    }
    return true
  })

  if (dryRun) {
    for (const client of toCreate) {
      skipped.push({ clientId: client.id, reason: 'dry_run_would_create' })
    }
    return {
      period,
      billingDay,
      dryRun,
      created,
      submitted,
      skipped,
      overdueMarked: overdueRows.length,
    }
  }

  if (toCreate.length) {
    const rows = toCreate.map(client => ({
      user_id: userId,
      client_id: client.id,
      period,
      amount: client.monthly_amount,
      status: 'draft' as const,
      due_date: dueDateForPeriod(period, client.billing_day),
    }))

    const { data: inserted, error: insertError } = await supabase
      .from('invoices')
      .insert(rows)
      .select('*, client:hosting_clients(*)')

    if (insertError) throw createError({ statusCode: 500, statusMessage: insertError.message })
    created.push(...((inserted ?? []) as InvoiceWithClient[]))
  }

  if (autoSubmit) {
    for (const invoice of created) {
      try {
        const result = await submitInvoiceForApproval(supabase, userId, invoice.id)
        if (!result.skipped && result.invoice) {
          submitted.push(result.invoice as InvoiceWithClient)
        }
      }
      catch (error) {
        skipped.push({
          clientId: invoice.client_id,
          reason: error instanceof Error ? error.message : 'submit_failed',
        })
      }
    }
  }

  const periodLabel = formatBillingPeriod(period)
  const dateKey = today

  if (submitted.length) {
    await createNotification(supabase, {
      userId,
      type: 'billing_invoices_ready',
      title: `${submitted.length} invoice${submitted.length === 1 ? '' : 's'} ready for approval`,
      message: `${periodLabel} hosting invoices were generated and queued in Email Approvals.`,
      href: '/email-approvals',
      dedupeKey: `billing-ready:${dateKey}:${period}`,
      metadata: {
        period,
        billing_day: billingDay,
        invoice_ids: submitted.map(i => i.id),
        count: submitted.length,
      },
    })
  }

  if (overdueRows.length) {
    await createNotification(supabase, {
      userId,
      type: 'invoice_overdue',
      title: `${overdueRows.length} invoice${overdueRows.length === 1 ? '' : 's'} overdue`,
      message: 'Payment is past due. Review unpaid hosting invoices.',
      href: '/hosting',
      dedupeKey: `invoice-overdue:${dateKey}`,
      metadata: {
        invoice_ids: overdueRows.map(row => row.id),
        count: overdueRows.length,
      },
    })
  }

  if (submitted.length || overdueRows.length) {
    await logAutomationEvent(
      supabase,
      userId,
      'Daily billing cycle completed',
      `Created ${created.length}, queued ${submitted.length}, overdue ${overdueRows.length}`,
      {
        period,
        billing_day: billingDay,
        created: created.length,
        submitted: submitted.length,
        overdue: overdueRows.length,
        skipped,
      },
    )
  }

  return {
    period,
    billingDay,
    dryRun,
    created,
    submitted,
    skipped,
    overdueMarked: overdueRows.length,
  }
}
