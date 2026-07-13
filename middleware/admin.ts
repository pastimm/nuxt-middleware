// 命名路由 middleware：admin gate。
// 需要请求里带 x-admin: superuser header（或 ?admin=1 的临时 token），
// 否则 403 + JSON 友好错误。
//
// 验证：
//   1. 路由 middleware 能用 createError 抛 403（而不是只能 navigateTo）。
//   2. SSR 抛错时 Nuxt 会走 error 页面，断言能拿到 statusCode 和 message。
import { defineNuxtRouteMiddleware, createError } from "nuxt/app";

export default defineNuxtRouteMiddleware((to) => {
  const headers = useRequestHeaders(["x-admin"]);
  const isAdmin = headers["x-admin"] === "superuser" || to.query.admin === "1";
  if (!isAdmin) {
    throw createError({
      statusCode: 403,
      statusMessage: "Admin only",
      fatal: true,
    });
  }
});
