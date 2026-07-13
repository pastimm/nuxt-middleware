<script setup>
// 故意触发 route middleware 抛错（418 fatal）。
definePageMeta({ middleware: "erroring" });
</script>

<template>
  <section>
    <h2>Erroring Page</h2>
    <p>You should not see this content — <code>erroring.ts</code> middleware throws a fatal 418 before the page renders.</p>
  </section>
</template>
