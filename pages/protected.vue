<script setup>
// 挂路由 middleware：不带 ?allow=1 的访问会被它重写到首页。
definePageMeta({ middleware: "protected" });

const route = useRoute();
</script>

<template>
  <section>
    <h2>Protected（命名 route middleware）</h2>
    <p>只有带 <code>?allow=1</code> 才能进到这页。</p>
    <dl>
      <dt>allow</dt>
      <dd><code>{{ route.query.allow ?? "（无）" }}</code></dd>
    </dl>
    <p>访问 <NuxtLink to="/protected">/protected</NuxtLink> 不带 <code>?allow=1</code> 可以看到重定向。</p>
  </section>
</template>
