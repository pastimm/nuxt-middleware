<script setup>
// 静态内容页：不需要 middleware。
</script>

<template>
  <section>
    <h2>About</h2>
    <p>一个没有任何 route middleware 的静态页——但全局的 <code>auth.global.ts</code> 仍然会跑。</p>
  </section>
</template>
