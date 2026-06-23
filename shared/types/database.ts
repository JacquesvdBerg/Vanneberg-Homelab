export type ProjectSlug = 'visionlink' | 'stanchion' | 'credence' | 'university' | 'personal'
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type EmailApprovalStatus = 'pending' | 'approved' | 'rejected' | 'sent'
export type ServiceStatus = 'online' | 'offline' | 'degraded' | 'unknown'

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
  url: string
  status: ServiceStatus
  description: string | null
  created_at: string
  updated_at: string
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
    }
  }
}
