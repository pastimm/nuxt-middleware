<script setup>
// 动态路由 page：验证 middleware 在带参数路径上的行为。
definePageMeta({ middleware: "i18n" });

const route = useRoute();
const id = computed(() => route.params.id);
const locale = computed(() => route.meta.locale || "en");
</script>

<template>
  <section>
    <h2>Dashboard / {{ id }}</h2>
    <p>动态路由 + i18n middleware。</p>
    <dl>
      <dt>id</dt>
      <dd><code>{{ id }}</code></dd>
      <dt>locale（来自 meta）</dt>
      <dd><code>{{ locale }}</code></dd>
    </dl>
  </section>
</template>
