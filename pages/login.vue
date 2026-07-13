<script setup>
// 登录页：auth.global.ts 白名单里的路径，用来承接被 ?gate=block 重定向的请求。
const route = useRoute();
const from = computed(() => route.query.from);
</script>

<template>
  <section>
    <h2>Login</h2>
    <p>This path is on the global middleware allowlist — <code>?gate=block</code> never redirects from here.</p>
    <p v-if="from">Redirected from: <code>{{ from }}</code></p>
  </section>
</template>
