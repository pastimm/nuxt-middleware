<script setup>
// prerender + redirect-to-target middleware 的源页面。
// 部署后请求这页时实际返回的是一段 meta-refresh HTML，浏览器跳到 /static-target。
definePageMeta({ middleware: "redirect-to-target" });
</script>

<template>
  <section>
    <h2>Static Source（prerender + middleware 重定向）</h2>
    <p>正常情况下你不会看到这段文字。</p>
    <p>
      <code>redirect-to-target</code> middleware 在 prerender 阶段就触发
      <code>navigateTo('/static-target')</code>，重定向被烘焙进了
      <code>.iga/static/static-source/index.html</code>——那只是一个 122 字节的
      <code>&lt;meta http-equiv="refresh"&gt;</code>。部署后访问本页，浏览器会自动
      跳到 <NuxtLink to="/static-target">/static-target</NuxtLink>。
    </p>
  </section>
</template>
