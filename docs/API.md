# Vanneberg Hub API

Developer reference for the Vanneberg Hub REST API.

**Interactive docs (when hosted):** [`/docs`](/docs) — Swagger-style OpenAPI UI powered by [Scalar](https://scalar.com).

**OpenAPI spec:** [`/openapi.yaml`](/openapi.yaml) — import into Postman or Insomnia.

**Base URL:** same origin as the hub (`/` server in the spec), or `http://localhost:3000` locally.

---

## Authentication

| Method | Use case |
|--------|----------|
| `x-api-key` header | n8n, scripts, server integrations |
| Supabase session cookie | Browser after login |

### API key (n8n / integrations)

```http
GET /api/tasks
x-api-key: your-N8N_API_KEY-value
Content-Type: application/json
```

Set `N8N_API_KEY` in the hub environment. The key authenticates as the first Supabase user.

---

## Endpoints

### Dashboard

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard` | Stats, focus tasks, activity feed, services, projects |

---

### Tasks

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List tasks. Query: `?project=visionlink&limit=10` |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

**Create body:**

```json
{
  "title": "Review workflow",
  "description": "Optional",
  "status": "todo",
  "priority": "medium",
  "project": "visionlink",
  "tags": ["dev"],
  "due_date": "2026-07-01"
}
```

**Enums:** `status`: `todo` \| `in_progress` \| `done` \| `cancelled` · `priority`: `low` \| `medium` \| `high` \| `urgent` · `project`: `visionlink` \| `stanchion` \| `credence` \| `university` \| `personal`

---

### Notes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notes` | List notes (pinned first) |
| POST | `/api/notes` | Create note |
| GET | `/api/notes/:id` | Get one note |
| PATCH | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

**Create body:**

```json
{
  "title": "Runbook",
  "content": "# Markdown content",
  "tags": ["homelab"],
  "pinned": false
}
```

---

### Email approvals

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/email-approvals` | List approvals |
| POST | `/api/email-approvals` | Create approval (n8n) |
| PATCH | `/api/email-approvals/:id` | Update status / draft |

**Create body:**

```json
{
  "sender": "client@example.com",
  "subject": "Question about project",
  "summary": "Short summary",
  "draft_reply": "Draft response text",
  "status": "pending"
}
```

**Status:** `pending` \| `approved` \| `rejected` \| `sent`

---

### Projects

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/projects` | List projects (read-only) |

---

### Automation events

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/events` | List events. Query: `?limit=50` (default 50) |
| POST | `/api/events` | Log event (n8n) |

**Create body:**

```json
{
  "source": "n8n",
  "type": "workflow.completed",
  "title": "Backup completed",
  "message": "Daily backup finished",
  "metadata": { "workflow_id": "abc123" }
}
```

---

### Homelab services

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/services` | List services |
| POST | `/api/services` | Create service |
| PATCH | `/api/services/:id` | Update service |
| DELETE | `/api/services/:id` | Delete service |
| GET | `/api/services/health` | Live Docker health check via SSH |

**Create body:**

```json
{
  "name": "n8n",
  "url": "https://n8n.example.com",
  "container_name": "n8n",
  "description": "Workflow automation"
}
```

- `url` is optional (null for internal-only services like postgres).
- `status` is auto-updated by `/api/services/health` when SSH is configured.

**Health response:**

```json
{
  "configured": true,
  "sshReachable": true,
  "hubStatus": "online",
  "summary": "6/6 services up",
  "checkedAt": "2026-06-28T15:00:00.000Z",
  "services": [
    {
      "id": "uuid",
      "name": "n8n",
      "containerName": "n8n",
      "status": "online",
      "dockerStatus": "Up 5 days"
    }
  ]
}
```

---

## Errors

| Code | Meaning |
|------|---------|
| 400 | Validation failed — check `statusMessage` and `data` |
| 401 | Missing/invalid auth |
| 404 | Resource not found |
| 500 | Server or database error |

**Delete responses:** `{ "success": true }`

---

## n8n examples

**Log an event:**

```http
POST /api/events
x-api-key: {{$env.N8N_API_KEY}}
Content-Type: application/json

{
  "source": "n8n",
  "type": "email.received",
  "title": "New email from client",
  "message": "Subject: Project update"
}
```

**Create email approval:**

```http
POST /api/email-approvals
x-api-key: {{$env.N8N_API_KEY}}
Content-Type: application/json

{
  "sender": "client@example.com",
  "subject": "Need a quote",
  "summary": "Asking for pricing",
  "draft_reply": "Hi, thanks for your email...",
  "status": "pending"
}
```

**Create task:**

```http
POST /api/tasks
x-api-key: {{$env.N8N_API_KEY}}
Content-Type: application/json

{
  "title": "Follow up with client",
  "priority": "high",
  "project": "visionlink"
}
```

---

## VisionLink hosting & invoicing

Monthly hosting billing for website clients. Flow:

1. **Add clients** — `POST /api/hosting-clients` or use **VisionLink Hosting** in the hub UI
2. **Daily billing cycle** — n8n calls `POST /api/invoices/run-billing-cycle` each morning
3. **Invoices auto-queue** — drafts are submitted to **Email Approvals** for your review
4. **You approve** in the hub → n8n sends the email (wire n8n to watch `email_approvals.status`)
5. **Mark paid** — `POST /api/invoices/:id/mark-paid` when payment received
6. **In-app notifications** — bell icon shows billing and overdue alerts

### Daily billing cycle (recommended)

Runs for clients whose `billing_day` matches today (1–28). Also marks overdue invoices and creates in-app notifications.

**Requires `x-api-key`** (session cookies are not accepted on this endpoint).

```http
POST https://vanneberg.co.za/api/invoices/run-billing-cycle
x-api-key: {{$env.N8N_API_KEY}}
Content-Type: application/json

{
  "auto_submit_for_approval": true
}
```

Response includes `created`, `submitted`, `overdueMarked`, and `skipped` counts.

Dry run (no writes):

```json
{ "dry_run": true }
```

**Vercel env required:** `N8N_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (service role is used for cron auth).

See `docs/n8n/billing-cycle-daily.md` for the full n8n workflow setup.

### n8n: send after approval

Poll or webhook when `email_approvals.status` becomes `approved`, send via Gmail/SMTP, then:

```http
PATCH /api/email-approvals/:id
{ "status": "sent" }

PATCH /api/invoices/:id
{ "status": "sent" }
```

---

## Notifications

In-app notifications for billing events. Shown in the top bar bell icon (polls every 60s).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications` | List notifications + `unreadCount` |
| PATCH | `/api/notifications/:id` | Mark read/unread `{ "read": true }` |
| POST | `/api/notifications/mark-all-read` | Mark all as read |

Query params for GET: `?unread=true`, `?limit=20`

Notification types: `billing_invoices_ready`, `invoice_overdue`, `email_approval_pending`, `system`

---

## Importing the OpenAPI spec

**Postman:** Import → Link → `https://your-hub-url/openapi.yaml`

**Insomnia:** Import → From URL → `https://your-hub-url/openapi.yaml`

**Scalar UI:** Open `https://your-hub-url/docs` in a browser.
