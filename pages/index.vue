<script setup>
// 首页：本身是 SSR 渲染（routeRules 没标记 prerender，构建后不会落到
// .iga/static/）。它的角色是把所有 middleware 用例的"预期行为"列出来，
// 方便人眼和自动断言一起对一遍。
//
// 同时显示从 server middleware 透传过来的 header（x-middleware-hit /
// x-request-id），证明：
//   server middleware → SSR 渲染周期 → page 的请求管线在同一个
//   catch-all function 里串联成功。
const headerOnServer = useRequestHeaders([
  "x-middleware-hit",
  "x-inject-request",
  "x-request-id",
  "x-ratelimit-remaining",
]);
const reason = useRoute().query.reason;
</script>

<template>
  <section>
    <h2>首页（SSR）</h2>
    <p>本页通过 Nitro 的 catch-all handler 渲染。</p>

    <p v-if="reason" class="badge">
      被另一个入口拦截并跳转过来的，原因：<code>{{ reason }}</code>
    </p>

    <h3>本响应上能观察到的信号</h3>
    <dl>
      <dt>x-middleware-hit</dt>
      <dd><code>{{ headerOnServer["x-middleware-hit"] ?? "（缺失）" }}</code></dd>
      <dt>x-request-id</dt>
      <dd><code>{{ headerOnServer["x-request-id"] ?? "（缺失）" }}</code></dd>
      <dt>x-ratelimit-remaining</dt>
      <dd><code>{{ headerOnServer["x-ratelimit-remaining"] ?? "（缺失）" }}</code></dd>
      <dt>x-inject-request</dt>
      <dd><code>{{ headerOnServer["x-inject-request"] ?? "（无）" }}</code></dd>
    </dl>

    <h3>覆盖的 middleware 用例</h3>
    <ul class="case-list">
      <li><b>server middleware</b>（Nitro 层）：request-id → global-header → cors → maintenance → rate-limit → request-logger</li>
      <li><b>全局 route middleware</b>：<code>auth.global.ts</code>，每个页面都会跑</li>
      <li><b>命名 route middleware</b>：protected / admin / i18n / cache-headers / erroring</li>
      <li><b>重定向</b>：<code>/protected</code> 不带 <code>?allow=1</code> → <code>/?reason=blocked-by-route-middleware</code></li>
      <li><b>403 fatal</b>：<code>/admin</code> 不带 <code>x-admin: superuser</code></li>
      <li><b>418 fatal</b>：<code>/erroring-page</code></li>
      <li><b>cache-control</b>：<code>/cached?ttl=10</code> → <code>Cache-Control: public, max-age=10</code></li>
      <li><b>OPTIONS 预检</b>：<code>OPTIONS /api/echo</code> → 204，handler 不执行</li>
      <li><b>限流</b>：同一 IP 每秒 61 次请求 → 429</li>
      <li><b>维护模式</b>：<code>x-force-maintenance: 1</code> → 503</li>
      <li><b>prerender 陷阱</b>：<code>/static-protected</code> 在部署后 middleware 不会针对请求重跑（详见该页）</li>
    </ul>
  </section>
</template>
