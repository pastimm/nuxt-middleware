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
    <h2>Home (SSR)</h2>
    <p>This page is rendered through the Nitro catch-all handler.</p>

    <p v-if="reason" class="badge">
      Block reason from another entry: <code>{{ reason }}</code>
    </p>

    <h3>Observable signals on this response</h3>
    <dl>
      <dt>x-middleware-hit</dt>
      <dd><code>{{ headerOnServer["x-middleware-hit"] ?? "(missing)" }}</code></dd>
      <dt>x-request-id</dt>
      <dd><code>{{ headerOnServer["x-request-id"] ?? "(missing)" }}</code></dd>
      <dt>x-ratelimit-remaining</dt>
      <dd><code>{{ headerOnServer["x-ratelimit-remaining"] ?? "(missing)" }}</code></dd>
      <dt>x-inject-request</dt>
      <dd><code>{{ headerOnServer["x-inject-request"] ?? "(none)" }}</code></dd>
    </dl>

    <h3>Covered middleware cases</h3>
    <ul class="case-list">
      <li><b>server middleware</b> (Nitro): request-id → global-header → cors → maintenance → rate-limit → request-logger</li>
      <li><b>global route middleware</b>: <code>auth.global.ts</code> runs on every page</li>
      <li><b>named route middleware</b>: protected / admin / i18n / cache-headers / erroring</li>
      <li><b>redirect</b>: <code>/protected</code> without <code>?allow=1</code> → <code>/?reason=blocked-by-route-middleware</code></li>
      <li><b>403 fatal</b>: <code>/admin</code> without <code>x-admin: superuser</code></li>
      <li><b>418 fatal</b>: <code>/erroring-page</code></li>
      <li><b>cache-control</b>: <code>/cached?ttl=10</code> → <code>Cache-Control: public, max-age=10</code></li>
      <li><b>OPTIONS preflight</b>: <code>OPTIONS /api/echo</code> → 204, no handler run</li>
      <li><b>rate limit</b>: 61 same-IP req/s → 429</li>
      <li><b>maintenance</b>: <code>x-force-maintenance: 1</code> → 503</li>
    </ul>
  </section>
</template>
