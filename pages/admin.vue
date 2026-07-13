<script setup>
// Admin 页面：挂 admin.ts route middleware。
// - 带 ?admin=1 或 x-admin: superuser 头：渲染
// - 否则：route middleware 抛 403 fatal → 走 Nuxt error 渲染
definePageMeta({ middleware: "admin" });
const headers = useRequestHeaders(["x-admin"]);
</script>

<template>
  <section>
    <h2>Admin (route middleware, 403 fatal)</h2>
    <p>Reachable via <code>?admin=1</code> or <code>x-admin: superuser</code> header.</p>
    <dl>
      <dt>x-admin</dt>
      <dd><code>{{ headers["x-admin"] ?? "(none)" }}</code></dd>
    </dl>
  </section>
</template>
