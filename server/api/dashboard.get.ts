export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const supabase = serverSupabaseClient(event)

  const [
    { count: taskTotal },
    { count: activeTasks },
    { count: noteTotal },
    { count: pinnedNotes },
    { count: pendingEmails },
    { count: recentEvents },
    { data: services },
  ] = await Promise.all([
    supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('user_id', user.id).in('status', ['todo', 'in_progress']),
    supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('pinned', true),
    supabase.from('email_approvals').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'pending'),
    supabase.from('automation_events').select('*', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
    supabase.from('homelab_services').select('status').eq('user_id', user.id),
  ])

  return {
    tasks: { total: taskTotal ?? 0, active: activeTasks ?? 0 },
    notes: { total: noteTotal ?? 0, pinned: pinnedNotes ?? 0 },
    emails: { pending: pendingEmails ?? 0 },
    events: { recent: recentEvents ?? 0 },
    services: {
      total: services?.length ?? 0,
      online: services?.filter(s => s.status === 'online').length ?? 0,
    },
  }
})
