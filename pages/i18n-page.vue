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
    <h2>i18n Page (meta passthrough)</h2>
    <p>Named middleware <code>i18n.ts</code> resolved locale and wrote it into <code>route.meta</code>.</p>
    <dl>
      <dt>locale</dt>
      <dd><code>{{ locale }}</code></dd>
      <dt>query.lang</dt>
      <dd><code>{{ route.query.lang ?? "(none)" }}</code></dd>
      <dt>serverHeaders (from global)</dt>
      <dd><code>{{ JSON.stringify(serverHeaders) }}</code></dd>
    </dl>
  </section>
</template>
