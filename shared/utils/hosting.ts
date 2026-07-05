import type { InvoiceStatus } from '#shared/types/database'

export function currentBillingPeriod(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function formatBillingPeriod(period: string): string {
  const [year, month] = period.split('-')
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })
}

export function formatHostingCurrency(amount: number): string {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount)
}

export function invoiceStatusBadge(status: string): 'success' | 'warning' | 'danger' | 'info' | 'muted' {
  const map: Record<InvoiceStatus, 'success' | 'warning' | 'danger' | 'info' | 'muted'> = {
    draft: 'muted',
    pending_approval: 'warning',
    sent: 'info',
    paid: 'success',
    overdue: 'danger',
    cancelled: 'muted',
  }
  return map[status as InvoiceStatus] ?? 'muted'
}
