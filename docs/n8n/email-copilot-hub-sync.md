# n8n: Email Copilot → Vanneberg Hub

Sync AI-triaged emails into the hub **Email Approvals** module (replacing Telegram-only review over time).

## Where to add it

Workflow: **Jacques Email Copilot — AI Triage & Telegram Approval**

After **Upsert Pending Email DB**, add a parallel branch (keep Telegram for now).

## New node: HTTP Request — Push to Hub

- **Method:** POST
- **URL:** `{{ $env.VANNERBERG_HUB_URL }}/api/email-approvals`
- **Authentication:** Generic Credential Type → **Header Auth** → `Vanneberg Hub API Key`
- **Body (JSON):**

```json
{
  "sender": "={{ $json.from_email || $json.from_raw }}",
  "subject": "={{ $json.subject }}",
  "summary": "={{ $json.summary }}",
  "draft_reply": "={{ $json.draft_reply }}",
  "status": "pending"
}
```

- **Options:** Continue On Fail = true (so Telegram still works if hub is down)

## Optional: log automation event

Add a second HTTP node (or merge after push):

**POST** `{{ $env.VANNERBERG_HUB_URL }}/api/events`

```json
{
  "source": "n8n",
  "type": "email.received",
  "title": "={{ 'Email: ' + $json.subject }}",
  "message": "={{ $json.summary }}",
  "metadata": {
    "email_uid": "={{ $json.email_uid }}",
    "category": "={{ $json.category }}",
    "priority": "={{ $json.priority }}"
  }
}
```

## Approval flow (hub → n8n send)

1. You approve in the hub UI (`status: approved`).
2. **Vanneberg Hub — Send Approved Emails** workflow polls and sends via SMTP.
3. Workflow marks approval `sent` in the hub.

Later: disable Telegram approve buttons when you use hub push notifications only.

## Test

```bash
curl -X POST https://hub.vanneberg.co.za/api/email-approvals \
  -H "x-api-key: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"sender":"test@example.com","subject":"Test","summary":"Hello","draft_reply":"Hi there","status":"pending"}'
```

Check **Email Approvals** in the hub UI.
