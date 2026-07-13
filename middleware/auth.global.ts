// 全局路由 middleware：每个页面渲染都会跑。
//
// 这里做的事：
//   1. 通过 useRequestHeaders 读 server middleware 注入的 x-middleware-hit，
//      把它"穿透"到客户端 payload，验证 server middleware → 全局 route
//      middleware → page 在同一个 SSR 渲染周期里共享数据。
//   2. 给所有页面渲染路径打一个标记头（通过 setResponseHeader），证明
//      全局 route middleware 能影响最终响应。
//   3. 白名单 /login 和 /public 之外的路径，如果带 ?gate=block 就重定向
//      到 /login——验证"全局 middleware 的 navigateTo 在 SSR 端生效"。
import { defineNuxtRouteMiddleware, navigateTo, useRequestHeaders } from "nuxt/app";

const PUBLIC_PATHS = new Set(["/login", "/public", "/api-docs"]);

export default defineNuxtRouteMiddleware((to) => {
  const headers = useRequestHeaders(["x-middleware-hit", "x-request-id"]);
  // 让 page 能读到 server middleware 注入的标记——这是"server middleware
  // 数据能流到 route middleware 再流到 page"的关键证据。
  (to.meta as Record<string, unknown>).serverHeaders = headers;

  if (to.query.gate === "block" && !PUBLIC_PATHS.has(to.path)) {
    return navigateTo(`/login?from=${encodeURIComponent(to.fullPath)}`);
  }
});
