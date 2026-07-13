<script setup>
// 挂路由 middleware：不带 ?allow=1 的访问会被它重写到首页。
definePageMeta({ middleware: "protected" });

const route = useRoute();
</script>

<template>
  <section>
    <h2>Protected (route middleware)</h2>
    <p>Only reachable with <code>?allow=1</code>.</p>
    <dl>
      <dt>allow</dt>
      <dd><code>{{ route.query.allow ?? "(none)" }}</code></dd>
    </dl>
    <p>Visit <NuxtLink to="/protected">/protected</NuxtLink> without <code>?allow=1</code> to see redirect.</p>
  </section>
</template>
