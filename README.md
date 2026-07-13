# nuxt-middleware

IGA Pages fixture for Nuxt 4 + middleware. The goal: exercise **every flavor of
middleware** (server and route, global and named) plus the typical things
middleware does — request id, CORS, rate-limit, maintenance, redirect, fatal
errors, cache headers, streaming — and expose observable signals (response
headers, response body fields, redirect locations, status codes) that a test
harness can assert against.

The whole project is intentionally served through a single Nitro catch-all
function via the `@iga-pages/nuxt` preset, so "middleware runs" really means
"the platform's edge router hands the request to the function, then Nitro runs
server middleware → route middleware → page/api".

## Layout

```
middleware/                  # Route-level middleware (Nuxt app layer)
  auth.global.ts             # Runs on every page render
  protected.ts               # ?allow=1 gate (named)
  admin.ts                   # x-admin header gate, throws 403 fatal (named)
  i18n.ts                    # Resolves locale → writes route.meta (named)
  cache-headers.ts           # Writes Cache-Control via h3 setHeader (named)
  erroring.ts                # Always throws 418 fatal (named)

pages/                       # Pages mounting the route middleware above
  index.vue                  # Home — lists every case + observable signals
  protected.vue              # definePageMeta({ middleware: 'protected' })
  admin.vue                  # middleware: 'admin'
  i18n-page.vue              # middleware: 'i18n'
  cached.vue                 # middleware: 'cache-headers'
  erroring-page.vue          # middleware: 'erroring'
  profile.vue                # Public page, used with ?gate=block
  login.vue                  # auth.global.ts allowlist destination
  dashboard/[id].vue         # Dynamic route, uses i18n middleware
  about.vue                  # No middleware; global still runs
  static.vue                 # Prerendered, no middleware
  static-protected.vue       # Prerendered + protected middleware (silent bypass case)
  api-docs.vue               # Lists every API endpoint

server/middleware/           # Server middleware (Nitro layer); runs in filename order
  00-request-id.ts           # Injects requestId (header + event.context)
  01-global-header.ts        # x-middleware-hit: global + echoes x-inject-request
  02-cors.ts                 # CORS + short-circuits OPTIONS preflight
  03-maintenance.ts          # Maintenance mode short-circuit (skips /api/health)
  04-rate-limit.ts           # In-memory per-IP rate limiter (60 req/s)
  05-request-logger.ts       # Accumulates request stats on event.context

server/api/                  # API handlers
  echo.ts                    # Returns middlewareHit / requestId / requestEcho
  headers.ts                 # Dumps all middleware-observable signals
  health.ts                  # Survives maintenance mode
  error.ts                   # Throws 500
  admin.ts                   # 403 without x-admin: superuser
  user.ts                    # Plain JSON
  items.ts                   # Plain JSON list
  stats.ts                   # Returns counter + last request
  stream.ts                  # Chunked text/plain response
```

## Test cases

Each row below is a behavior the fixture exists to exercise. Build the project
and run each request; the right-hand column is the assertion.

### Server middleware

| Case | Request | Expected |
| --- | --- | --- |
| Global marker header | `GET /api/echo` | response header `x-middleware-hit: global` |
| Request id injected | `GET /api/echo` | response header `x-request-id` non-empty, body `requestId` matches |
| Request header echo | `GET /api/echo` with `x-inject-request: foo` | response header `x-inject-echo: foo` |
| CORS allow-origin | `GET /api/echo` | response header `access-control-allow-origin: *` |
| CORS preflight short-circuit | `OPTIONS /api/echo` | `204`, empty body, echo handler not executed |
| Maintenance short-circuit | `GET /` with `x-force-maintenance: 1` | `503`, body `{maintenance: true}` |
| Maintenance allowlist | `GET /api/health` with `x-force-maintenance: 1` | `200` |
| Rate limit | 61 same-IP requests within 1s | 61st returns `429` with `x-ratelimit-remaining: 0` |
| Cross-handler state | `GET /api/stats` | body `stats.count` reflects prior request count |
| Filename ordering | (any request) | `requestId` populated by `00-*` even though `05-*` runs later |

### Route middleware

| Case | Request | Expected |
| --- | --- | --- |
| Global runs on every page | `GET /about` | response header `x-middleware-hit: global` |
| Named redirect | `GET /protected` (no `allow`) | `302` to `/?reason=blocked-by-route-middleware` |
| Named pass-through | `GET /protected?allow=1` | `200`, renders page |
| Fatal 403 | `GET /admin` (no header) | `403`, Nuxt error page |
| Fatal 403 bypass | `GET /admin?admin=1` | `200` |
| Fatal 418 | `GET /erroring-page` | `418`, Nuxt error page |
| Cache-control | `GET /cached?ttl=30` | response headers `cache-control: public, max-age=30`, `x-route-cache: middleware` |
| meta passthrough | `GET /i18n-page?lang=ja` | page renders resolved locale `ja` from `route.meta` |
| Global allowlist | `GET /login?from=/profile` | `200`, never redirected away |
| Global redirect | `GET /profile?gate=block` | `302` to `/login?from=/profile?gate=block` |
| Dynamic route + middleware | `GET /dashboard/42` | `200`, renders |

### Prerender vs middleware (the silent bypass)

| Case | Local dev | Deployed on IGA Pages |
| --- | --- | --- |
| `GET /static-protected` (no `?allow=1`) | `302` to `/?reason=blocked-by-route-middleware` — middleware runs | `200` — platform serves `.iga/static/static-protected/index.html` directly, **middleware never runs** |
| `GET /static-protected?allow=1` | `200` | `200` (same HTML) |
| `GET /static` | `200` | `200` |

**Takeaway**: do not rely on route middleware to protect prerendered pages.
Move protection to a server handler or keep the route SSR.

### API handlers

| Endpoint | Behavior |
| --- | --- |
| `GET /api/echo` | Returns `{ ok, framework, major, middlewareHit, requestEcho, requestId, rateLimitRemaining, path }` |
| `GET /api/headers` | Dumps every observable signal split into `response` / `request` / `context` |
| `GET /api/health` | Maintenance-safe; returns `{ status: 'ok', requestId, ts }` |
| `GET /api/user?id=N` | Plain JSON |
| `GET /api/items?seed=N` | List of items (1–20) |
| `GET /api/admin` | `403` without `x-admin: superuser`; `200` with it |
| `GET /api/error` | Always throws `500` |
| `GET /api/stats` | `{ stats, requestId }` from `05-request-logger` |
| `GET /api/stream` | Chunked `text/plain` with four lines |

## Build & run

```bash
npm install
npm run build       # outputs .iga/server (node-listener preset)
npm run dev         # local dev server
npm run preview     # preview built output
```

## Notes on what this verifies for IGA Pages

- **Middleware is processed inside the function, not at the platform edge.** All
  middleware (server + route) lives in `.iga/server/index.mjs`; the platform only
  routes the catch-all.
- **`event.context` is the canonical bridge** between server middleware and
  handlers. `requestId`, `middlewareHit`, and `stats` all flow through it.
- **Route middleware can mutate the final response.** `cache-headers.ts` writes
  headers via `useRequestEvent()` + h3 `setHeader` (Nuxt's `setResponseHeader`
  auto-import is unreliable in route middleware context, hence the h3 import).
- **Fatal errors in route middleware produce real status codes** (`403`, `418`)
  on the wire — the function does not crash, Nuxt's error renderer takes over.
- **Short-circuiting from server middleware works** (CORS preflight, maintenance,
  rate-limit) and stops the downstream handler from running.
