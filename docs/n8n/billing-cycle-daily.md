# n8n: Daily VisionLink billing cycle

Runs every morning on your homelab n8n instance and calls the hub on Vercel.

## Prerequisites

1. **Vercel** (`vanneberg.co.za`) env vars:
   - `N8N_API_KEY` — long random secret
   - `SUPABASE_SERVICE_ROLE_KEY` — required for cron writes (bypasses RLS)
2. **Supabase migration** `005_notifications.sql` applied
3. **n8n** on homelab with outbound HTTPS to Vercel

## n8n workflow (manual setup)

### 1. Schedule Trigger

- **Trigger:** Schedule Trigger
- **Mode:** Every day
- **Hour:** 7
- **Minute:** 0
- **Timezone:** Africa/Johannesburg

### 2. HTTP Request — run billing cycle

- **Method:** POST
- **URL:** `https://vanneberg.co.za/api/invoices/run-billing-cycle`
- **Authentication:** None (use header below)
- **Headers:**
  - `x-api-key`: your `N8N_API_KEY` value (store in n8n credentials or env)
  - `Content-Type`: `application/json`
- **Body (JSON):**
  ```json
  {
    "auto_submit_for_approval": true
  }
  ```

### 3. Optional — IF node for logging

If `count.submitted > 0` or `count.overdueMarked > 0`, log to n8n execution history. In-app notifications are created automatically by the hub — no Telegram/email needed.

## What happens each run

1. Marks `sent` invoices past `due_date` as `overdue`
2. Finds **active** clients where `billing_day` = today's day (capped at 28)
3. Creates draft invoices for the current month (skips if already exists)
4. Queues each new invoice in **Email Approvals**
5. Creates **in-app notifications** (bell icon) when invoices are ready or overdue
6. Logs an `automation_events` row

## Test before going live

```bash
curl -X POST https://vanneberg.co.za/api/invoices/run-billing-cycle \
  -H "x-api-key: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"dry_run": true}'
```

Then run without `dry_run` on a day when a test client has matching `billing_day`.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| 401 Unauthorized | Check `x-api-key` matches Vercel `N8N_API_KEY` |
| 500 service role | Set `SUPABASE_SERVICE_ROLE_KEY` on Vercel |
| Nothing created | No client has `billing_day` matching today, or invoice already exists |
| Notifications missing | Apply migration `005_notifications.sql` |

## Related workflow

After you approve emails in the hub, a separate n8n workflow should send via Gmail/SMTP when `email_approvals.status = approved`. See `docs/API.md`.
