<script setup lang="ts">
// 顶层 layout：所有页面共用一个 nav + 渲染区。这样断言可以从 HTML 里
// 直接看到当前路径对应哪一条 middleware 用例。
const route = useRoute();
const links = [
  { to: "/", label: "首页" },
  { to: "/protected?allow=1", label: "Protected (?allow=1)" },
  { to: "/protected", label: "Protected（不带 allow）" },
  { to: "/admin", label: "Admin（无 header）" },
  { to: "/profile", label: "Profile" },
  { to: "/dashboard/42", label: "Dashboard/42" },
  { to: "/about", label: "About" },
  { to: "/login", label: "Login" },
  { to: "/cached?ttl=10", label: "Cached (ttl=10)" },
  { to: "/i18n-page", label: "i18n 页面" },
  { to: "/erroring-page", label: "抛错页面" },
  { to: "/static", label: "静态预渲染" },
  { to: "/static-protected", label: "静态 + Middleware" },
  { to: "/static-source", label: "静态→静态重定向" },
  { to: "/api-docs", label: "API 文档" },
];

// 同时比对 path 和 query 才能区分同 path 不同 query 的链接
// （例如 /protected?allow=1 vs /protected，/cached?ttl=10 vs 其他 ttl）。
function isActive(to: string): boolean {
  const [path, search = ""] = to.split("?");
  if (route.path !== path) return false;
  if (!search) return Object.keys(route.query).length === 0;
  const linkQuery = new URLSearchParams(search);
  for (const [k, v] of linkQuery) {
    if (String(route.query[k] ?? "") !== v) return false;
  }
  // 还要保证 route 里没有 link 没声明的额外 query key，
  // 否则 /protected?allow=1&foo=bar 也会点亮 /protected?allow=1。
  for (const k of Object.keys(route.query)) {
    if (!linkQuery.has(k)) return false;
  }
  return true;
}
</script>

<template>
  <main>
    <h1>IGA Nuxt 4 middleware fixture</h1>
    <nav>
      <NuxtLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        :class="{ active: isActive(l.to) }"
      >
        {{ l.label }}
      </NuxtLink>
    </nav>
    <NuxtPage />
  </main>
</template>

<style>
main {
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  max-width: 900px;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1a1a1a;
}
h1 { font-size: 1.5rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.15rem; margin: 1rem 0 0.25rem; }
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  padding: 0.5rem;
  background: #f6f7f8;
  border-radius: 6px;
  margin-bottom: 1rem;
}
nav a {
  padding: 0.25rem 0.5rem;
  font-size: 0.8rem;
  text-decoration: none;
  color: #0a6;
  border-radius: 4px;
  border: 1px solid transparent;
}
nav a.active { background: #e6f7f0; border-color: #0a6; }
dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.25rem 1rem; margin: 0.5rem 0; }
dt { color: #555; font-size: 0.85rem; }
dd { margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85rem; }
code { background: #f0f0f0; padding: 0.1rem 0.3rem; border-radius: 3px; font-size: 0.85rem; }
section { padding: 0.5rem 0; border-bottom: 1px solid #eee; }
ul.case-list { padding-left: 1.1rem; line-height: 1.5; }
ul.case-list li { margin: 0.2rem 0; }
.badge { display: inline-block; padding: 0.1rem 0.4rem; border-radius: 4px; background: #ffd; border: 1px solid #cc9; font-size: 0.75rem; }
</style>
