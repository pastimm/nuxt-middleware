<script setup>
// Admin 页面：挂 admin.ts route middleware。
// - 带 ?admin=1 或 x-admin: superuser 头：渲染
// - 否则：route middleware 抛 403 fatal → 走 Nuxt error 渲染
definePageMeta({ middleware: "admin" });
const headers = useRequestHeaders(["x-admin"]);
</script>

<template>
  <section>
    <h2>Admin（命名 route middleware，403 fatal）</h2>
    <p>只有带 <code>?admin=1</code> 或 <code>x-admin: superuser</code> 请求头才能进。</p>
    <dl>
      <dt>x-admin</dt>
      <dd><code>{{ headers["x-admin"] ?? "（无）" }}</code></dd>
    </dl>
  </section>
</template>
