<script setup>
// API 文档页：列出 fixture 暴露的所有 endpoint 和它们各自验证的 middleware 行为。
// 让断言可以从一个固定页面看到所有 API case 的入口。
const endpoints = [
  { method: "GET", path: "/api/echo", case: "server middleware → API handler 链路；返回 middlewareHeader / requestEcho / requestId" },
  { method: "GET", path: "/api/headers", case: "回显所有 server middleware 注入的响应头和请求头" },
  { method: "GET", path: "/api/user", case: "正常 JSON 响应；走完所有 server middleware" },
  { method: "GET", path: "/api/items", case: "列表接口；用 query.seed 控制返回数量" },
  { method: "GET", path: "/api/admin", case: "没有 x-admin 头时由 server handler 抛 403" },
  { method: "GET", path: "/api/error", case: "handler 主动抛 500，看错误页面渲染" },
  { method: "GET", path: "/api/stream", case: "流式响应（每个 chunk 独立 write）" },
  { method: "GET", path: "/api/health", case: "维护模式下唯一不被 03-maintenance 短路" },
  { method: "GET", path: "/api/stats", case: "返回 server middleware 累积的请求数与最后请求信息" },
];
</script>

<template>
  <section>
    <h2>API 文档</h2>
    <p>下面所有 endpoint 都由 Nitro handler 提供，跟 server middleware 跑在同一个 catch-all function 里。</p>
    <table>
      <thead>
        <tr><th>方法</th><th>路径</th><th>验证的 middleware 行为</th></tr>
      </thead>
      <tbody>
        <tr v-for="e in endpoints" :key="e.path">
          <td><code>{{ e.method }}</code></td>
          <td><code>{{ e.path }}</code></td>
          <td>{{ e.case }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
table { border-collapse: collapse; width: 100%; margin-top: 0.5rem; font-size: 0.85rem; }
th, td { border: 1px solid #e3e3e3; padding: 0.3rem 0.5rem; text-align: left; vertical-align: top; }
th { background: #f6f7f8; }
</style>
