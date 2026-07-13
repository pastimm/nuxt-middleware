# nuxt-middleware

IGA Pages 上 Nuxt 4 + middleware 的 fixture。目标：把**所有种类的 middleware**
（server / route、global / named）加上 middleware 常见的行为——request id、CORS、
限流、维护模式、重定向、fatal 错误、缓存头、流式响应——都跑一遍，并暴露出可观察的
信号（响应头、响应体字段、重定向地址、状态码）供测试断言。

整个项目通过 `@iga-pages/nuxt` preset 走单一 Nitro catch-all function 提供，所以
"middleware 跑了"的真正含义是："平台 edge router 把请求交给 function，然后 Nitro
按 server middleware → route middleware → page/api 的顺序执行"。

## 目录结构

```
middleware/                  # Route 层 middleware（Nuxt app 层）
  auth.global.ts             # 全局：每个页面渲染都会跑
  protected.ts               # ?allow=1 gate（命名）
  admin.ts                   # x-admin 头 gate，抛 403 fatal（命名）
  i18n.ts                    # 解析 locale → 写到 route.meta（命名）
  cache-headers.ts           # 通过 h3 setHeader 写 Cache-Control（命名）
  erroring.ts                # 永远抛 418 fatal（命名）

pages/                       # 挂上面 route middleware 的页面
  index.vue                  # 首页——列出所有 case + 可观察信号
  protected.vue              # definePageMeta({ middleware: 'protected' })
  admin.vue                  # middleware: 'admin'
  i18n-page.vue              # middleware: 'i18n'
  cached.vue                 # middleware: 'cache-headers'
  erroring-page.vue          # middleware: 'erroring'
  profile.vue                # 公开页，配合 ?gate=block 用
  login.vue                  # auth.global.ts 白名单的落点
  dashboard/[id].vue         # 动态路由，挂 i18n middleware
  about.vue                  # 无 middleware；全局 middleware 仍会跑
  static.vue                 # Prerender，无 middleware
  static-protected.vue       # Prerender + protected middleware（"静默烘焙"对照 case）
  api-docs.vue               # 列出所有 API endpoint

server/middleware/           # Server middleware（Nitro 层）；按文件名顺序执行
  00-request-id.ts           # 注入 requestId（header + event.context）
  01-global-header.ts        # x-middleware-hit: global + 透传 x-inject-request
  02-cors.ts                 # CORS + 短路 OPTIONS 预检
  03-maintenance.ts          # 维护模式短路（跳过 /api/health）
  04-rate-limit.ts           # 内存级 IP 限流（60 req/s）
  05-request-logger.ts       # 累积 stats 到 event.context

server/api/                  # API handler
  echo.ts                    # 返回 middlewareHit / requestId / requestEcho
  headers.ts                 # 一锅端回显所有 middleware 可观察信号
  health.ts                  # 维护模式下存活
  error.ts                   # 抛 500
  admin.ts                   # 不带 x-admin: superuser 时返回 403
  user.ts                    # 普通 JSON
  items.ts                   # 普通 JSON 列表
  stats.ts                   # 返回 counter + 最后一次请求信息
  stream.ts                  # chunked text/plain 响应
```

## 测试用例

下表每一条都是这个 fixture 想覆盖的行为。构建项目后跑对应请求，最右列就是可断言的预期值。

### Server middleware

| Case | 请求 | 预期 |
| --- | --- | --- |
| 全局标记头 | `GET /api/echo` | 响应头含 `x-middleware-hit: global` |
| 注入 request id | `GET /api/echo` | 响应头 `x-request-id` 非空，body 里的 `requestId` 跟它一致 |
| 请求头透传 | `GET /api/echo` 带 `x-inject-request: foo` | 响应头 `x-inject-echo: foo` |
| CORS allow-origin | `GET /api/echo` | 响应头 `access-control-allow-origin: *` |
| CORS 预检短路 | `OPTIONS /api/echo` | `204`，body 为空，echo handler 不执行 |
| 维护模式短路 | `GET /` 带 `x-force-maintenance: 1` | `503`，body `{maintenance: true}` |
| 维护模式白名单 | `GET /api/health` 带 `x-force-maintenance: 1` | `200` |
| 限流 | 同 IP 1 秒内 61 次请求 | 第 61 次返回 `429`，`x-ratelimit-remaining: 0` |
| 跨 handler 共享状态 | `GET /api/stats` | body 里的 `stats.count` 反映之前的请求次数 |
| 文件名顺序 | （任意请求）| `requestId` 由 `00-*` 注入，即便 `05-*` 在后面才跑也能读到 |

### Route middleware

| Case | 请求 | 预期 |
| --- | --- | --- |
| 全局跑在每个页面 | `GET /about` | 响应头 `x-middleware-hit: global` |
| 命名 middleware 重定向 | `GET /protected`（不带 `allow`） | `302` 跳 `/?reason=blocked-by-route-middleware` |
| 命名 middleware 放行 | `GET /protected?allow=1` | `200`，渲染页面 |
| 403 fatal | `GET /admin`（无 header） | `403`，Nuxt 错误页 |
| 403 fatal 绕过 | `GET /admin?admin=1` | `200` |
| 418 fatal | `GET /erroring-page` | `418`，Nuxt 错误页 |
| Cache-control | `GET /cached?ttl=30` | 响应头 `cache-control: public, max-age=30`，`x-route-cache: middleware` |
| meta 透传 | `GET /i18n-page?lang=ja` | 页面渲染时从 `route.meta` 拿到 locale `ja` |
| 全局白名单 | `GET /login?from=/profile` | `200`，不会被重定向走 |
| 全局重定向 | `GET /profile?gate=block` | `302` 跳 `/login?from=/profile?gate=block` |
| 动态路由 + middleware | `GET /dashboard/42` | `200`，正常渲染 |

### Prerender vs middleware（构建时烘焙）

| Case | 本地 dev / `node .iga/server` | 部署到 IGA Pages |
| --- | --- | --- |
| `GET /static-protected`（不带 `?allow=1`） | `302` 跳 `/?reason=blocked-by-route-middleware`——middleware 在请求时跑 | `200`——但 body 是 122 字节的 `<meta http-equiv="refresh" url=/?reason=...>`；middleware 的重定向在**构建时被烘焙进了静态 HTML** |
| `GET /static-protected?allow=1` | `200`，渲染页面 | `200`——**跟上面是同一段 122 字节的重定向 HTML**；构建时的 middleware 看不到实时 query，所以 `?allow=1` 绕不过去 |
| `GET /static` | `200` | `200` |

**这意味着**：Nuxt 的 prerender 阶段会执行 route middleware。middleware 的重定向不会丢——
它会变成 prerender HTML 里的 `<meta http-equiv="refresh">`。但 middleware 只在**构建时跑一次**，
不是每次请求都跑，所以任何运行时输入（query、header、cookie）它都看不到。

**结论**：prerender + middleware 适合只依赖构建时信息的逻辑（永久重定向、默认 locale）。
它**不**适合运行时的 gate（`?allow=1`、`x-admin: superuser`、`auth.global.ts` 的
`?gate=block`）——这些场景请把路由保持为 SSR。

### API handler

| Endpoint | 行为 |
| --- | --- |
| `GET /api/echo` | 返回 `{ ok, framework, major, middlewareHit, requestEcho, requestId, rateLimitRemaining, path }` |
| `GET /api/headers` | 把所有可观察信号分到 `response` / `request` / `context` 三组返回 |
| `GET /api/health` | 维护模式安全；返回 `{ status: 'ok', requestId, ts }` |
| `GET /api/user?id=N` | 普通 JSON |
| `GET /api/items?seed=N` | 列表接口，返回 1–20 条 |
| `GET /api/admin` | 不带 `x-admin: superuser` 返回 `403`；带了返回 `200` |
| `GET /api/error` | 永远抛 `500` |
| `GET /api/stats` | `{ stats, requestId }`，来自 `05-request-logger` |
| `GET /api/stream` | chunked `text/plain`，四行 |

## 构建与运行

```bash
npm install
npm run build       # 产物落在 .iga/server（node-listener preset）
npm run dev         # 本地 dev server
npm run preview     # 预览构建产物
npm run typecheck   # 类型检查
```

## 这个 fixture 给 IGA Pages 验证了哪些点

- **Middleware 在 function 里处理，不在平台 edge**。所有 middleware（server + route）
  都在 `.iga/server/index.mjs` 里；平台只负责把请求路由到 catch-all。
- **`event.context` 是 server middleware 跟 handler 之间的标准桥梁**。`requestId`、
  `middlewareHit`、`stats` 都走这条通道。
- **Route middleware 能改最终响应**。`cache-headers.ts` 通过 `useRequestEvent()` + h3 的
  `setHeader` 写响应头（Nuxt 自带的 `setResponseHeader` 自动导入在 route middleware 里
  不可靠，所以直接 import h3）。
- **Route middleware 抛 fatal 错误时返回真实状态码**（`403`、`418`）——function 不会
  挂掉，Nuxt 的错误渲染器接管。
- **Server middleware 能短路下游 handler**（CORS 预检、维护模式、限流），下游 handler
  不会被执行。
- **Prerender 会让 route middleware 在构建时跑一次**，重定向会被烘焙成 meta-refresh，
  运行时输入对它无效——详见前文 "Prerender vs middleware" 小节。
