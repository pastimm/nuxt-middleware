<script setup>
// 非保护的页面：用来配合 ?gate=block 验证全局 auth.global.ts 的重定向。
const route = useRoute();
const headers = useRequestHeaders(["x-middleware-hit", "x-request-id"]);
</script>

<template>
  <section>
    <h2>Profile（全局 middleware 拦截）</h2>
    <p>这是一个公开页，但如果带 <code>?gate=block</code>，全局 <code>auth.global.ts</code> 会重定向到 <code>/login</code>。</p>
    <dl>
      <dt>x-middleware-hit</dt>
      <dd><code>{{ headers["x-middleware-hit"] ?? "（缺失）" }}</code></dd>
      <dt>x-request-id</dt>
      <dd><code>{{ headers["x-request-id"] ?? "（缺失）" }}</code></dd>
      <dt>route.fullPath</dt>
      <dd><code>{{ route.fullPath }}</code></dd>
    </dl>
  </section>
</template>
