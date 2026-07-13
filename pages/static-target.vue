<script setup>
// prerender 的目标页面。作为 redirect-to-target 的落点。
definePageMeta({});
const builtAt = new Date().toISOString();
</script>

<template>
  <section>
    <h2>Static Target（prerender 重定向落点）</h2>
    <p>这是 prerender + middleware 重定向的目标页面。</p>
    <p>
      访问 <NuxtLink to="/static-source">/static-source</NuxtLink> 时，浏览器最终会
      落到这里——但实现路径跟 SSR 重定向不一样：源页面是一段烘焙好的 meta-refresh，
      而不是 server 返回 302。
    </p>
    <dl>
      <dt>构建时间（烘焙进 HTML）</dt>
      <dd><code>{{ builtAt }}</code></dd>
    </dl>
  </section>
</template>
