// 维护模式短路：当环境里打开了 MAINTENANCE=1（或请求带 x-force-maintenance: 1）
// 时，所有非 /api/health 的请求都直接返回 503 + JSON。
//
// 这条 middleware 验证"server middleware 能完全短路下游 handler 和 route
// middleware"——下游的 API handler 不应该被触发，x-middleware-hit 也不应该
// 出现（因为 01-global-header 已经跑过、但这条更晚，所以 hit 头会有；
// 而 /api/echo 的 body 不会包含 ok:true，因为 echo handler 根本没执行）。
//
// 断言点：
//   - 当 MAINTENANCE=1 时，GET / 返回 503，body { maintenance: true }
//   - GET /api/health 仍然 200
//   - GET /api/echo 在维护模式下不会跑到 echo handler
export default defineEventHandler((event) => {
  const forced = getHeader(event, "x-force-maintenance") === "1";
  const enabled = forced || process.env.MAINTENANCE === "1";
  if (!enabled) return;

  const url = getRequestURL(event);
  if (url.pathname.startsWith("/api/health")) return;

  setResponseStatus(event, 503);
  setHeader(event, "Retry-After", "300");
  return {
    maintenance: true,
    requestId: event.context.requestId ?? null,
    until: "server-side maintenance window",
  };
});
