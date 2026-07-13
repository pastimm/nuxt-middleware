// 命名路由 middleware：故意抛错的场景。
// 用来验证：route middleware 抛错时，平台 catch-all function 不会 500、
// Nuxt 会走 error.vue（或默认错误页面），并把 statusCode 透传。
import { defineNuxtRouteMiddleware, createError } from "nuxt/app";

export default defineNuxtRouteMiddleware(() => {
  throw createError({
    statusCode: 418,
    statusMessage: "I'm a teapot (route middleware error test)",
    fatal: true,
  });
});
