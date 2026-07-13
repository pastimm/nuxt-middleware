<script setup>
// 验证：route middleware 通过 to.meta 把数据传给 page。
// 这里读 auth.global.ts 注入的 serverHeaders（来自 useRequestHeaders）。
definePageMeta({ middleware: "i18n" });

const route = useRoute();
const serverHeaders = computed(() => route.meta.serverHeaders || {});
const locale = computed(() => route.meta.locale || "en");
</script>

<template>
  <section>
    <h2>i18n 页面（meta 透传）</h2>
    <p>命名 middleware <code>i18n.ts</code> 解析了 locale，写进了 <code>route.meta</code>。</p>
    <dl>
      <dt>locale</dt>
      <dd><code>{{ locale }}</code></dd>
      <dt>query.lang</dt>
      <dd><code>{{ route.query.lang ?? "（无）" }}</code></dd>
      <dt>serverHeaders（来自全局 middleware）</dt>
      <dd><code>{{ JSON.stringify(serverHeaders) }}</code></dd>
    </dl>
  </section>
</template>
