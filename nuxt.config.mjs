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
    // 三个 prerender 对照页面：
    //   /static              纯静态，无 middleware
    //   /static-protected    prerender + protected middleware（演示"烘焙"语义）
    //   /static-source       prerender + redirect-to-target middleware
    //   /static-target       prerender，作为重定向落点
    "/static": { prerender: true },
    "/static-protected": { prerender: true },
    "/static-source": { prerender: true },
    "/static-target": { prerender: true },
  },
});
