<script setup>
// 静态预渲染（prerender）+ 命名 route middleware 的对照页面。
// routeRules 里把它标了 prerender: true，构建时会落到 .iga/static/。
//
// **关键陷阱**：在真实 IGA Pages 部署中，平台 resolver 会优先把
// .iga/static/ 下的 HTML 直接吐给客户端——请求不进 Nitro function，
// 所以 server middleware 和 route middleware 在请求时都不会跑。
// 也就是说：把受 middleware 保护（或被 middleware 改头）的页面 prerender，
// middleware 的运行时拦截**会被静默绕过**。
//
// 但本地 `npm run dev` / `node .iga/server/index.mjs` 不会模拟这一步——
// 这两个入口仍然会跑全套 middleware。所以本页的"是否被重定向"在本地和
// 部署后**结果不一样**，这本身就是这条 fixture 想暴露的语义。
definePageMeta({ middleware: "protected" });

// 这些值是 build 时 SSR 渲染的快照（prerender 把它写进 HTML），
// 不是请求时 server middleware 注入的值——部署后访问这页你看到的
// 仍然是 build 时的快照。
const headers = useRequestHeaders(["x-middleware-hit", "x-request-id"]);
</script>

<template>
  <section>
    <h2>Static Protected (prerender + route middleware)</h2>
    <p>
      This page is prerendered (<code>routeRules['/static-protected'].prerender</code>
      is <code>true</code>) and also mounts the <code>protected</code> route
      middleware via <code>definePageMeta</code>.
    </p>
    <p>
      <b>Behavior depends on where you run it:</b>
    </p>
    <ul class="case-list">
      <li>
        <b>Local dev / <code>node .iga/server</code></b>: middleware still runs
        against each request — <code>/static-protected</code> without
        <code>?allow=1</code> redirects just like <code>/protected</code>.
      </li>
      <li>
        <b>Deployed on IGA Pages</b>: the platform resolver serves
        <code>.iga/static/static-protected/index.html</code> directly and
        <b>skips the function entirely</b>. The middleware never executes
        against the live request — accessing <code>/static-protected</code>
        returns the pre-rendered HTML regardless of <code>?allow=1</code>,
        silently bypassing the gate.
      </li>
    </ul>
    <p>
      The takeaway: do <b>not</b> rely on route middleware to protect
      prerendered pages — move that check to a server handler or a
      non-prerendered route.
    </p>
    <dl>
      <dt>x-middleware-hit (baked into HTML at build time)</dt>
      <dd><code>{{ headers["x-middleware-hit"] ?? "(missing)" }}</code></dd>
      <dt>x-request-id (baked into HTML at build time)</dt>
      <dd><code>{{ headers["x-request-id"] ?? "(missing)" }}</code></dd>
    </dl>
  </section>
</template>
