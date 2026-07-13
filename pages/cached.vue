<script setup>
// 验证：route middleware 能改最终响应头。
definePageMeta({ middleware: "cache-headers" });

const route = useRoute();
const ttl = computed(() => route.query.ttl ?? "60");
</script>

<template>
  <section>
    <h2>Cache-Control 页（route middleware 写响应头）</h2>
    <p>响应里应该带 <code>Cache-Control: public, max-age={{ ttl }}</code> 和 <code>X-Route-Cache: middleware</code>。</p>
    <p>试试 <NuxtLink to="/cached?ttl=30">/cached?ttl=30</NuxtLink> 或 <NuxtLink to="/cached?ttl=120">/cached?ttl=120</NuxtLink>。</p>
  </section>
</template>
