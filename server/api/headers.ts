// /api/headers：把"middleware 跑过了"的所有可观察信号一锅端返回：
//   - 响应头里的 access-control-* / x-middleware-hit / x-ratelimit-* / x-request-id
//     这些是 server middleware 通过 setHeader 写到响应上的，可在客户端拿到。
//   - event.context 上的信号，handler 在 SSR 端可读。
//   - 客户端透传的请求头。
//
// 注意：handler 自己不能 getHeader('x-middleware-hit')，因为 setHeader 写
// 的是响应头而不是请求头——这正是 fixture 想强调的细节。
export default defineEventHandler((event) => {
  return {
    // 这些信号最终会出现在响应头里，断言从 fetch 的 response.headers 读。
    response: {
      middlewareHit: event.context.middlewareHit ?? null,
      rateLimitLimit: getHeader(event, "x-ratelimit-limit") ?? null,
      rateLimitRemaining: getHeader(event, "x-ratelimit-remaining") ?? null,
      requestId: getHeader(event, "x-request-id") ?? null,
    },
    // 客户端请求里带的头（验证 middleware 能透传请求头）。
    request: {
      injectRequest: getHeader(event, "x-inject-request") ?? null,
      admin: getHeader(event, "x-admin") ?? null,
      userAgent: getHeader(event, "user-agent") ?? null,
    },
    // event.context：所有 middleware 共享的内存桥梁。
    context: {
      requestId: event.context.requestId ?? null,
      middlewareHit: event.context.middlewareHit ?? null,
      statsCount: event.context.stats?.count ?? null,
    },
  };
});
