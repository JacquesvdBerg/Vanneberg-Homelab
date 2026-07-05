import { billingCycleSchema } from '#shared/utils/schemas'

export default defineEventHandler(async (event) => {
  const user = await requireApiKeyAuth(event)
  const body = await readBody(event).catch(() => ({}))

  let payload
  try {
    payload = billingCycleSchema.parse(body)
  }
  catch (error) {
    handleZodError(error)
  }

  const supabase = getAuthorizedSupabase(event)
  const result = await runBillingCycle(supabase, user.id, {
    period: payload.period,
    autoSubmitForApproval: payload.auto_submit_for_approval ?? true,
    dryRun: payload.dry_run ?? false,
  })

  return {
    ...result,
    count: {
      created: result.created.length,
      submitted: result.submitted.length,
      skipped: result.skipped.length,
      overdueMarked: result.overdueMarked,
    },
  }
})
