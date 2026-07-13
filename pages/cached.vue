<script setup>
// 验证：route middleware 能改最终响应头。
definePageMeta({ middleware: "cache-headers" });

const route = useRoute();
const ttl = computed(() => route.query.ttl ?? "60");
</script>

<template>
  <section>
    <h2>Cached Page (route middleware sets cache-control)</h2>
    <p>Response should include <code>Cache-Control: public, max-age={{ ttl }}</code> and <code>X-Route-Cache: middleware</code>.</p>
    <p>Try <NuxtLink to="/cached?ttl=30">/cached?ttl=30</NuxtLink> or <NuxtLink to="/cached?ttl=120">/cached?ttl=120</NuxtLink>.</p>
  </section>
</template>
