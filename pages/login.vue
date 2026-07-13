<script setup>
// 登录页：auth.global.ts 白名单里的路径，用来承接被 ?gate=block 重定向的请求。
const route = useRoute();
const from = computed(() => route.query.from);
</script>

<template>
  <section>
    <h2>Login</h2>
    <p>本路径在全局 middleware 白名单中——<code>?gate=block</code> 不会从这里被重定向走。</p>
    <p v-if="from">跳转来源：<code>{{ from }}</code></p>
  </section>
</template>
