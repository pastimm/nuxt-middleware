// 命名路由 middleware：通过 definePageMeta({ middleware: "protected" }) 挂到
// /protected 页面。Nuxt 的页面渲染管线会在 SSR 阶段执行它，验证"server
// middleware + 路由 middleware + page"在同一个 catch-all function 里能按
// 顺序串通。
//
// 全局 middleware（server/middleware/*）跟路由 middleware（middleware/*）
// 是两个不同的执行点：前者在 Nitro 层、后者在 Nuxt app 层。两者都跑通
// 才算"middleware 转发"这条路径完整覆盖。
import { defineNuxtRouteMiddleware, navigateTo } from "nuxt/app";

export default defineNuxtRouteMiddleware((to) => {
  // 没有 ?allow=1 就把请求重写到首页，让断言能直接看到重定向生效。
  if (to.query.allow !== "1") {
    return navigateTo("/?reason=blocked-by-route-middleware");
  }
});
