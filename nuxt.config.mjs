import igaPagesNuxt from "@iga-pages/nuxt";

export default defineNuxtConfig({
  modules: [igaPagesNuxt],
  // 让 / 不走 prerender：这样才能验证 SSR + middleware 真实跑通。
  // 整个场景的关键就是请求落进 catch-all function，由 Nitro runtime
  // 按"server middleware → route middleware → page/api"顺序处理。
  routeRules: {
    // 给特定路由打标记头，让平台 edge router 层就能识别这是哪条 fixture。
    "/api/echo": {
      headers: {
        "x-fixture": "middleware-nuxt4",
      },
    },
    "/api/**": {
      headers: {
        "x-fixture-scope": "api",
      },
    },
    // /about 不预渲染——保持 SSR，配合 server middleware 跑全套。
    // 如果你想测 prerender + middleware 的组合，可以把下面这行打开：
    // "/about": { prerender: true },
  },
});
