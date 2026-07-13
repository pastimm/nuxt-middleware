<script setup>
// 故意触发 route middleware 抛错（418 fatal）。
definePageMeta({ middleware: "erroring" });
</script>

<template>
  <section>
    <h2>抛错页面</h2>
    <p>正常情况下你不会看到这段文字——<code>erroring.ts</code> middleware 在页面渲染之前就抛了 418 fatal。</p>
  </section>
</template>
