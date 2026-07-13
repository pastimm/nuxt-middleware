<script setup>
// 纯 prerender 静态页面，不挂任何 route middleware。
// 用来跟 /static-protected 对比：在没有 route middleware 干扰的情况下，
// prerender 页面的请求行为是怎样的。
definePageMeta({});
const builtAt = new Date().toISOString();
</script>

<template>
  <section>
    <h2>Static (prerender only)</h2>
    <p>This page is prerendered at build time and has no route middleware.</p>
    <dl>
      <dt>built at (baked into HTML)</dt>
      <dd><code>{{ builtAt }}</code></dd>
    </dl>
  </section>
</template>
