// 命名路由 middleware：cache-control / swr 模拟。
// 在 SSR 响应上挂 cache-control 头，验证 route middleware 能改最终响应头
// （与 server middleware 的 setHeader 互不冲突——后者在前，前者可以覆盖）。
//
// 注意：route middleware 里 nuxt/app 的自动导入不全（setHeader / setResponseHeader
// 都拿不到），所以走 useRequestEvent → 拿到底层 h3 event → 从 h3 显式 import
// setHeader。这条路径本身也是一个有用的可观察信号：route middleware 能直接写
// 响应头。
import { setHeader } from "h3";
import { defineNuxtRouteMiddleware, useRequestEvent } from "nuxt/app";

export default defineNuxtRouteMiddleware((to) => {
  const ttl = (to.query.ttl as string) || "60";
  const event = useRequestEvent();
  if (event) {
    setHeader(event, "Cache-Control", `public, max-age=${ttl}`);
    setHeader(event, "X-Route-Cache", "middleware");
  }
});
