<script setup>
// 非保护的页面：用来配合 ?gate=block 验证全局 auth.global.ts 的重定向。
const route = useRoute();
const headers = useRequestHeaders(["x-middleware-hit", "x-request-id"]);
</script>

<template>
  <section>
    <h2>Profile (global middleware gate)</h2>
    <p>Public page, but if you hit it with <code>?gate=block</code>, global <code>auth.global.ts</code> redirects to <code>/login</code>.</p>
    <dl>
      <dt>x-middleware-hit</dt>
      <dd><code>{{ headers["x-middleware-hit"] ?? "(missing)" }}</code></dd>
      <dt>x-request-id</dt>
      <dd><code>{{ headers["x-request-id"] ?? "(missing)" }}</code></dd>
      <dt>route.fullPath</dt>
      <dd><code>{{ route.fullPath }}</code></dd>
    </dl>
  </section>
</template>
