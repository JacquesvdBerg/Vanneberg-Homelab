# Vanneberg Hub

A private, self-hosted productivity and homelab operating system built for Jacques. Vanneberg Hub replaces Homepage dashboards, Todoist, basic note apps, and miscellaneous personal tools — while serving as the central UI for n8n automations.

## Tech Stack

- **Frontend:** Nuxt 4, TypeScript, TailwindCSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime-ready)
- **Validation:** Zod
- **Automation:** n8n via REST API

## Features

| Module | Description |
|--------|-------------|
| Dashboard | Overview of tasks, notes, emails, events, and services |
| Tasks | Full task management with status, priority, projects, tags, due dates |
| Notes | Markdown notes with tags and pinning |
| Email Approvals | Review and approve n8n-generated email drafts |
| Projects | VisionLink, Stanchion, Credence, University, Personal |
| Automation Events | Log and view events from n8n workflows |
| Homelab Services | Monitor and link to self-hosted services |

## Getting Started

### Prerequisites

- Node.js 22+
- A Supabase project at `https://iypqcjkkafttiyvaaxta.supabase.co`

### 1. Clone and install

```bash
git clone <repo-url>
cd vanneberg-hub
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your Supabase anon key and service role key from the [Supabase dashboard](https://supabase.com/dashboard).

### 3. Link Supabase and apply migrations

You’re already logged into the Supabase CLI on this machine. The project is linked to **vanneberg-homelab** (`iypqcjkkafttiyvaaxta`).

```bash
# First time on a new machine:
npx supabase login          # opens browser
npm run db:link             # link to vanneberg-homelab

# Push new migrations after editing supabase/migrations/
npm run db:push

# Check local vs remote migration status
npm run db:status
```

If the database already has tables but migration history is empty, baseline with:

```bash
npx supabase migration repair --status applied --linked 001 002 003 004 005
```

### 4. Create a user

In Supabase Auth, create a user with email/password for login.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API (n8n Integration)

Full developer reference: **[docs/API.md](docs/API.md)** · **Live docs:** `/docs` · **OpenAPI spec:** `/openapi.yaml`

All endpoints support session auth (browser) or API key auth for n8n.

Set `N8N_API_KEY` in your environment, then call endpoints with:

```
x-api-key: your-secure-api-key
```

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/notes` | List notes |
| POST | `/api/notes` | Create note |
| PATCH | `/api/notes/:id` | Update note |
| GET | `/api/projects` | List projects |
| GET | `/api/email-approvals` | List email approvals |
| POST | `/api/email-approvals` | Create email approval |
| PATCH | `/api/email-approvals/:id` | Update approval status |
| GET | `/api/events` | List automation events |
| POST | `/api/events` | Log automation event |
| GET | `/api/services` | List homelab services |
| POST | `/api/services` | Add service |
| GET | `/api/dashboard` | Dashboard stats |

### n8n Example

```json
POST /api/events
Headers: { "x-api-key": "your-key", "Content-Type": "application/json" }
Body: {
  "source": "n8n",
  "type": "workflow.completed",
  "title": "Backup completed",
  "message": "Daily backup finished successfully",
  "metadata": { "workflow_id": "abc123" }
}
```

## Docker

```bash
cp .env.example .env
# Edit .env with your credentials

docker compose up -d --build
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
├── app/
│   ├── assets/css/         # Global styles & design tokens
│   ├── components/ui/      # Design system components
│   ├── composables/        # Auth & Supabase clients
│   ├── layouts/            # App & auth layouts
│   ├── middleware/         # Route middleware
│   ├── pages/              # Route pages (modules)
│   └── plugins/            # Client plugins
├── server/api/             # REST API for UI & n8n
├── shared/
│   ├── types/              # TypeScript types
│   └── utils/              # Schemas (Zod) & helpers
├── supabase/migrations/    # Database schema
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Design System

Custom components (no Nuxt UI): AppShell, Sidebar, Topbar, PageHeader, Card, StatCard, DataTable, Button, Badge, EmptyState, Modal, Select, Input, Textarea, Tabs, Dropdown, Avatar, MarkdownViewer.

Dark mode by default. Desktop-first, minimal aesthetic with subtle shadows and soft borders.

## License

Private — Jacques Vanneberg
