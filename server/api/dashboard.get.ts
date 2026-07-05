import type { AutomationEvent, EmailApproval, HomelabService, Invoice, InvoiceWithClient, Note, Project, Task } from '#shared/types/database'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const supabase = serverSupabaseClient(event)
  const userId = user.id
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const today = new Date().toISOString().split('T')[0]

  await supabase
    .from('invoices')
    .update({ status: 'overdue' })
    .eq('user_id', userId)
    .eq('status', 'sent')
    .lt('due_date', today)

  const [
    { count: taskTotal },
    { count: activeTasks },
    { count: noteTotal },
    { count: pinnedNotesCount },
    { count: pendingEmails },
    { count: recentEventsCount },
    { count: unpaidInvoices },
    { count: draftInvoices },
    { data: services },
    { data: recentTasks },
    { data: recentEvents },
    { data: pinnedNotes },
    { data: pendingApprovals },
    { data: unpaidInvoiceRows },
    { data: projects },
    { data: allTasks },
    { data: urgentTasks },
  ] = await Promise.all([
    supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('user_id', userId).in('status', ['todo', 'in_progress']),
    supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('pinned', true),
    supabase.from('email_approvals').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'pending'),
    supabase.from('automation_events').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', sevenDaysAgo),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('user_id', userId).in('status', ['sent', 'overdue']),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'draft'),
    supabase.from('homelab_services').select('*').eq('user_id', userId).order('name'),
    supabase.from('tasks').select('*').eq('user_id', userId).order('updated_at', { ascending: false }).limit(6),
    supabase.from('automation_events').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(6),
    supabase.from('notes').select('*').eq('user_id', userId).eq('pinned', true).order('updated_at', { ascending: false }).limit(4),
    supabase.from('email_approvals').select('*').eq('user_id', userId).eq('status', 'pending').order('created_at', { ascending: false }).limit(3),
    supabase.from('invoices').select('*, client:hosting_clients(*)').eq('user_id', userId).in('status', ['sent', 'overdue', 'draft', 'pending_approval']).order('due_date', { ascending: true, nullsFirst: false }).limit(5),
    supabase.from('projects').select('*').order('name'),
    supabase.from('tasks').select('*').eq('user_id', userId),
    supabase.from('tasks').select('*').eq('user_id', userId).in('status', ['todo', 'in_progress']).or(`priority.eq.urgent,due_date.lte.${today}`).order('due_date', { ascending: true, nullsFirst: false }).limit(5),
  ])

  const tasks = (allTasks ?? []) as Task[]
  const projectStats = ((projects ?? []) as Project[]).map(project => {
    const projectTasks = tasks.filter(t => t.project === project.slug)
    return {
      ...project,
      total: projectTasks.length,
      active: projectTasks.filter(t => t.status !== 'done' && t.status !== 'cancelled').length,
    }
  })

  const activity = [
  ...(recentTasks ?? []).map((t: Task) => ({
    id: `task-${t.id}`,
    type: 'task' as const,
    title: t.title,
    subtitle: t.project ? `${t.project} · ${t.status}` : t.status,
    status: t.status,
    priority: t.priority,
    at: t.updated_at,
  })),
  ...(recentEvents ?? []).map((e: AutomationEvent) => ({
    id: `event-${e.id}`,
    type: 'event' as const,
    title: e.title,
    subtitle: `${e.source} · ${e.type}`,
    at: e.created_at,
  })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 8)

  return {
    stats: {
      tasks: { total: taskTotal ?? 0, active: activeTasks ?? 0 },
      notes: { total: noteTotal ?? 0, pinned: pinnedNotesCount ?? 0 },
      emails: { pending: pendingEmails ?? 0 },
      events: { recent: recentEventsCount ?? 0 },
      services: {
        total: services?.length ?? 0,
        online: services?.filter((s: HomelabService) => s.status === 'online').length ?? 0,
      },
      invoices: {
        unpaid: unpaidInvoices ?? 0,
        draft: draftInvoices ?? 0,
      },
    },
    focusTasks: (urgentTasks ?? []) as Task[],
    recentTasks: (recentTasks ?? []) as Task[],
    recentEvents: (recentEvents ?? []) as AutomationEvent[],
    pinnedNotes: (pinnedNotes ?? []) as Note[],
    pendingApprovals: (pendingApprovals ?? []) as EmailApproval[],
    hostingInvoices: (unpaidInvoiceRows ?? []) as InvoiceWithClient[],
    services: (services ?? []) as HomelabService[],
    projects: projectStats,
    activity,
  }
})
