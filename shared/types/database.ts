export type ProjectSlug = 'visionlink' | 'stanchion' | 'credence' | 'university' | 'personal'
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type EmailApprovalStatus = 'pending' | 'approved' | 'rejected' | 'sent'
export type ServiceStatus = 'online' | 'offline' | 'degraded' | 'unknown'
export type InvoiceStatus = 'draft' | 'pending_approval' | 'sent' | 'paid' | 'overdue' | 'cancelled'
export type NotificationType = 'billing_invoices_ready' | 'invoice_overdue' | 'email_approval_pending' | 'system'

export interface Project {
  id: string
  slug: ProjectSlug
  name: string
  description: string | null
  color: string | null
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  project: ProjectSlug | null
  tags: string[]
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface Note {
  id: string
  user_id: string
  title: string
  content: string
  tags: string[]
  pinned: boolean
  created_at: string
  updated_at: string
}

export interface EmailApproval {
  id: string
  user_id: string
  sender: string
  subject: string
  summary: string | null
  draft_reply: string | null
  status: EmailApprovalStatus
  created_at: string
  updated_at: string
}

export interface AutomationEvent {
  id: string
  user_id: string
  source: string
  type: string
  title: string
  message: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface HomelabService {
  id: string
  user_id: string
  name: string
  url: string | null
  status: ServiceStatus
  description: string | null
  container_name: string | null
  created_at: string
  updated_at: string
}

export interface HostingClient {
  id: string
  user_id: string
  name: string
  email: string
  company: string | null
  hosting_plan: string | null
  monthly_amount: number
  billing_day: number
  notes: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  user_id: string
  client_id: string
  period: string
  amount: number
  status: InvoiceStatus
  due_date: string | null
  sent_at: string | null
  paid_at: string | null
  email_approval_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceWithClient extends Invoice {
  client?: HostingClient
}

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string | null
  href: string | null
  read: boolean
  metadata: Record<string, unknown>
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      projects: { Row: Project; Insert: Omit<Project, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Project, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<Project> }
      tasks: { Row: Task; Insert: Omit<Task, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Task, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<Task> }
      notes: { Row: Note; Insert: Omit<Note, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Note, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<Note> }
      email_approvals: { Row: EmailApproval; Insert: Omit<EmailApproval, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<EmailApproval, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<EmailApproval> }
      automation_events: { Row: AutomationEvent; Insert: Omit<AutomationEvent, 'id' | 'created_at'> & Partial<Pick<AutomationEvent, 'id' | 'created_at'>>; Update: Partial<AutomationEvent> }
      homelab_services: { Row: HomelabService; Insert: Omit<HomelabService, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<HomelabService, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<HomelabService> }
      hosting_clients: { Row: HostingClient; Insert: Omit<HostingClient, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<HostingClient, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<HostingClient> }
      invoices: { Row: Invoice; Insert: Omit<Invoice, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Invoice, 'id' | 'created_at' | 'updated_at'>>; Update: Partial<Invoice> }
      notifications: { Row: Notification; Insert: Omit<Notification, 'id' | 'created_at'> & Partial<Pick<Notification, 'id' | 'created_at'>>; Update: Partial<Notification> }
    }
  }
}
