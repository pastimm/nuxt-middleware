// server api：用来验证 SSR handler 走 server middleware → 真正的
// API handler 这条完整链路。返回 body 里同时夹带：
//   - middleware 注入的 event.context 信号（中间件跑过的最直接证据）
//   - 客户端请求里带的自定义 header（验证 server middleware 能读请求头）
//   - requestId（验证所有阶段共享同一个 event）
export default defineEventHandler((event) => {
  return {
    ok: true,
    framework: "nuxt",
    major: 4,
    // context 信号——这是同一 Nitro 进程内 middleware → handler 最直接的桥梁。
    middlewareHit: event.context.middlewareHit ?? null,
    // 客户端透传的请求头：配合 `x-inject-request: <任意值>` 测头透传。
    requestEcho: getHeader(event, "x-inject-request") ?? null,
    // 共享的 requestId（由 00-request-id middleware 注入）。
    requestId: event.context.requestId ?? null,
    // 当前请求自己的响应头（ratelimit 由 04-rate-limit 写到响应头里）。
    rateLimitRemaining: getHeader(event, "x-ratelimit-remaining") ?? null,
    path: getRequestURL(event).pathname,
  };
});
