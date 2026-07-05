# Cloudflare setup — Vanneberg Hub + homelab

Your domain `vanneberg.co.za` already exposes homelab services (e.g. `n8n.vanneberg.co.za` via Cloudflare Tunnel). The hub is deployed to **Vercel**, not the homelab — so DNS is different from n8n.

## Architecture

```
Browser / phone (anywhere)
    → hub.vanneberg.co.za (Cloudflare DNS → Vercel)
    → Supabase (cloud)

Homelab n8n (192.168.50.x)
    → outbound HTTPS → hub.vanneberg.co.za/api/*  (x-api-key)
    → no inbound SSH required from Vercel

Homelab SSH (192.168.50.20)
    → only reachable on LAN / VPN (not exposed via Cloudflare)
```

## Part 1 — Hub on Vercel (recommended)

### 1. Deploy to Vercel

1. Push `Vanneberg-Homelab` to GitHub (if not already).
2. [vercel.com](https://vercel.com) → **Add Project** → import the repo.
3. Framework preset: **Nuxt**.
4. Add environment variables (Production + Preview):

| Variable | Value |
|----------|--------|
| `NUXT_PUBLIC_SUPABASE_URL` | `https://iypqcjkkafttiyvaaxta.supabase.co` |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | from Supabase dashboard (server only) |
| `N8N_API_KEY` | long random secret (same value in n8n) |

Optional (homelab Docker health — **only works if you later add Tailscale or a push agent**; skip for Vercel-only deploy):

| Variable | Notes |
|----------|--------|
| `HOMELAB_SSH_HOST` | Do not use `192.168.x.x` on Vercel |
| `HOMELAB_SSH_*` | LAN IPs are unreachable from Vercel |

5. Deploy. Note the Vercel URL (e.g. `vanneberg-hub.vercel.app`).

### 2. Cloudflare DNS (same zone as n8n)

In **Cloudflare Dashboard → vanneberg.co.za → DNS → Records**:

**Option A — subdomain (recommended)**

| Type | Name | Target | Proxy |
|------|------|--------|-------|
| CNAME | `hub` | `cname.vercel-dns.com` | Proxied (orange cloud) |

Result: `https://hub.vanneberg.co.za`

**Option B — apex**

| Type | Name | Target | Proxy |
|------|------|--------|-------|
| A | `@` | `76.76.21.21` | Proxied |
| CNAME | `www` | `cname.vercel-dns.com` | Proxied |

(Vercel apex IP may change — confirm in Vercel → Domains.)

### 3. Attach domain in Vercel

Vercel project → **Settings → Domains** → add `hub.vanneberg.co.za` (or `vanneberg.co.za`).

Wait for SSL (Cloudflare + Vercel both terminate HTTPS — use **Full (strict)** in Cloudflare SSL/TLS).

### 4. Cloudflare SSL mode

**SSL/TLS → Overview → Full (strict)**

### 5. Verify

```bash
curl -I https://hub.vanneberg.co.za/docs
curl https://hub.vanneberg.co.za/openapi.yaml
```

---

## Part 2 — Homelab tunnel (already done for n8n)

`n8n.vanneberg.co.za` uses **Cloudflare Tunnel** (`cloudflared`) on the homelab PC. You do **not** need another tunnel for the hub if it lives on Vercel.

Typical tunnel config reference (on homelab, `/etc/cloudflared/config.yml` or Coolify):

```yaml
tunnel: <your-tunnel-id>
credentials-file: /path/to/<tunnel-id>.json

ingress:
  - hostname: n8n.vanneberg.co.za
    service: http://localhost:5678
  - service: http_status:404
```

To add more homelab services later (e.g. `portainer.vanneberg.co.za`), add another `hostname` block pointing at the local port.

### MCP / SSE note (n8n)

If MCP clients disconnect, disable **gzip** and **buffering** for `/mcp-server/` on the reverse proxy in front of n8n (or in Cloudflare — avoid transforming SSE paths).

---

## Part 3 — SSH and service health

**Vercel cannot SSH to `192.168.50.20`.** Cloudflare Tunnel is for HTTP services, not raw SSH from serverless.

| Approach | Use when |
|----------|----------|
| **LAN only** | Developing on home Wi‑Fi (`HOMELAB_SSH_HOST=192.168.50.20` in local `.env`) |
| **Tailscale** | You want remote SSH/monitoring from laptop or phone |
| **Homelab cron → hub API** | Vercel needs service status without inbound SSH |

Homelab push example (cron on server every 5 min):

```bash
curl -X POST https://hub.vanneberg.co.za/api/events \
  -H "x-api-key: $N8N_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"source":"homelab","type":"health.ping","title":"Homelab OK"}'
```

---

## Part 4 — n8n environment variables (homelab)

In n8n **Settings → Variables** (or Docker env):

| Variable | Example |
|----------|---------|
| `VANNERBERG_HUB_URL` | `https://hub.vanneberg.co.za` |
| `N8N_API_KEY` | same as Vercel `N8N_API_KEY` |

Create credential **HTTP Header Auth** named `Vanneberg Hub API Key`:

- Header name: `x-api-key`
- Header value: your `N8N_API_KEY`

---

## Checklist

- [ ] Vercel project deployed with Supabase + `N8N_API_KEY`
- [ ] Cloudflare CNAME `hub` → Vercel
- [ ] Domain added in Vercel, SSL working
- [ ] `https://hub.vanneberg.co.za/docs` loads
- [ ] n8n variable `VANNERBERG_HUB_URL` set
- [ ] n8n credential `Vanneberg Hub API Key` created
- [ ] Workflows **Daily Billing Cycle** and **Send Approved Emails** active
- [ ] Email Copilot updated to POST `/api/email-approvals` (see `docs/n8n/email-copilot-hub-sync.md`)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| DNS not resolving | Wait for propagation; check Cloudflare proxy is on |
| 525 SSL error | Cloudflare SSL → Full (strict); verify Vercel cert |
| n8n 401 on hub API | `N8N_API_KEY` must match on Vercel and n8n credential |
| Health check fails on Vercel | Expected — remove SSH env vars or use push agent |
| Redirect loop | Check Cloudflare “Always use HTTPS” + Vercel domain config |
