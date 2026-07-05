import { z } from 'zod'

export const projectSlugSchema = z.enum(['visionlink', 'stanchion', 'credence', 'university', 'personal'])
export const taskStatusSchema = z.enum(['todo', 'in_progress', 'done', 'cancelled'])
export const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
export const emailApprovalStatusSchema = z.enum(['pending', 'approved', 'rejected', 'sent'])
export const serviceStatusSchema = z.enum(['online', 'offline', 'degraded', 'unknown'])

export const taskCreateSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  project: projectSlugSchema.nullable().optional(),
  tags: z.array(z.string()).optional(),
  due_date: z.string().nullable().optional(),
})

export const taskUpdateSchema = taskCreateSchema.partial()

export const noteCreateSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.string().optional(),
  tags: z.array(z.string()).optional(),
  pinned: z.boolean().optional(),
})

export const noteUpdateSchema = noteCreateSchema.partial()

export const emailApprovalCreateSchema = z.object({
  sender: z.string().min(1),
  subject: z.string().min(1),
  summary: z.string().nullable().optional(),
  draft_reply: z.string().nullable().optional(),
  status: emailApprovalStatusSchema.optional(),
})

export const emailApprovalUpdateSchema = emailApprovalCreateSchema.partial()

export const automationEventCreateSchema = z.object({
  source: z.string().min(1),
  type: z.string().min(1),
  title: z.string().min(1),
  message: z.string().nullable().optional(),
  metadata: z.record(z.unknown()).optional(),
})

export const homelabServiceCreateSchema = z.object({
  name: z.string().min(1),
  url: z.union([z.string().url(), z.literal(''), z.null()])
    .optional()
    .transform(val => (val && String(val).trim() ? String(val).trim() : null)),
  status: serviceStatusSchema.optional(),
  description: z.string().nullable().optional(),
  container_name: z.string().trim().nullable().optional(),
})

export const homelabServiceUpdateSchema = homelabServiceCreateSchema.partial()

export const projectCreateSchema = z.object({
  slug: projectSlugSchema,
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
})

export const projectUpdateSchema = projectCreateSchema.partial().omit({ slug: true })

export const invoiceStatusSchema = z.enum(['draft', 'pending_approval', 'sent', 'paid', 'overdue', 'cancelled'])

export const hostingClientCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  company: z.string().nullable().optional(),
  hosting_plan: z.string().nullable().optional(),
  monthly_amount: z.coerce.number().positive(),
  billing_day: z.coerce.number().int().min(1).max(28).optional(),
  notes: z.string().nullable().optional(),
  active: z.boolean().optional(),
})

export const hostingClientUpdateSchema = hostingClientCreateSchema.partial()

export const invoiceCreateSchema = z.object({
  client_id: z.string().uuid(),
  period: z.string().regex(/^\d{4}-\d{2}$/),
  amount: z.coerce.number().positive().optional(),
  status: invoiceStatusSchema.optional(),
  due_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
})

export const invoiceUpdateSchema = z.object({
  status: invoiceStatusSchema.optional(),
  due_date: z.string().nullable().optional(),
  paid_at: z.string().nullable().optional(),
  sent_at: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
})

export const invoiceGenerateSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  client_id: z.string().uuid().optional(),
})

export const billingCycleSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  auto_submit_for_approval: z.boolean().optional(),
  dry_run: z.boolean().optional(),
})

export const notificationUpdateSchema = z.object({
  read: z.boolean(),
})
