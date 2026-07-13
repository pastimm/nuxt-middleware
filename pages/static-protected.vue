<script setup>
// 静态预渲染（prerender）+ 命名 route middleware 的对照页面。
// routeRules 里把它标了 prerender: true，构建时会落到 .iga/static/。
//
// **关键事实（部署后实测）**：Nuxt 的 prerender 阶段会执行 route
// middleware，并把重定向"烘焙"成一个 122 字节的
// `<meta http-equiv="refresh">` HTML 写进 .iga/static/。请求时平台直接
// 吐这个文件——middleware 不会针对当前请求再跑一次。
//
// 也就是说：
//   - 访问 /static-protected       → 浏览器跳到 /?reason=blocked-by-route-middleware
//   - 访问 /static-protected?allow=1 → 同样的 122 字节，同样跳首页
//                                    （?allow=1 在请求时根本不会被 middleware 看到）
//
// 这条 case 的意义：暴露"prerender + middleware"语义差的边界——
// 构建时的 middleware 跑了，但只看得到 build-time 输入，看不到 request-time 输入。
definePageMeta({ middleware: "protected" });

// 这些值在 prerender 模式下永远不会进 page body——
// middleware 在 build 时就触发了 navigateTo，HTML 里只有 meta-refresh。
// 它们只在 dev 模式（不 prerender）下能看到。
const headers = useRequestHeaders(["x-middleware-hit", "x-request-id"]);
</script>

<template>
  <section>
    <h2>Static Protected（prerender + route middleware）</h2>
    <p>
      本页是预渲染的（<code>routeRules['/static-protected'].prerender</code> 为
      <code>true</code>），同时通过 <code>definePageMeta</code> 挂了
      <code>protected</code> route middleware。
    </p>
    <p><b>行为取决于在哪里运行：</b></p>
    <ul class="case-list">
      <li>
        <b>本地 dev / <code>node .iga/server</code></b>：middleware 在请求时跑。
        不带 <code>?allow=1</code> 访问 <code>/static-protected</code> 会返回
        <code>302</code>；带 <code>?allow=1</code> 才能渲染本页。
      </li>
      <li>
        <b>部署到 IGA Pages</b>：构建时的 prerender 已经把 middleware 跑过了，
        它当时重定向了。这个重定向被烘焙成一段 122 字节的
        <code>&lt;meta http-equiv="refresh"&gt;</code> HTML，请求时平台直接吐这个文件。
        所以 <b>无论</b> 访问 <code>/static-protected</code> 还是
        <code>/static-protected?allow=1</code>，返回的都是同一段重定向 HTML——
        实时的 query 绕不过这个 gate，因为 middleware 根本看不到实时请求。
      </li>
    </ul>
    <p>
      结论：prerender + middleware 适合"只依赖构建时信息的逻辑"（永久重定向、默认 locale）。
      它<b>不</b>适合运行时的 gate（<code>?allow=1</code>、<code>x-admin: superuser</code>、cookie）。
      这些场景请保持路由为 SSR。
    </p>
    <dl>
      <dt>x-middleware-hit（仅 dev 能看到，prerender 出来的 HTML 里没有）</dt>
      <dd><code>{{ headers["x-middleware-hit"] ?? "（缺失）" }}</code></dd>
      <dt>x-request-id（仅 dev 能看到，prerender 出来的 HTML 里没有）</dt>
      <dd><code>{{ headers["x-request-id"] ?? "（缺失）" }}</code></dd>
    </dl>
  </section>
</template>
