// Nitro server middleware 按文件名字母序执行。前缀 00/01/... 是为了让执行
// 顺序在断言里可预测。这条 middleware 演示：
//   1. 给每个请求生成一个唯一 id，挂到 event.context 上——后续 handler
//      （包括 API handler 和 SSR 渲染）都能拿到同一个 id，用来验证"所有
//      处理阶段共享同一个 event"。
//   2. 同时把 id 作为响应头返回，端到端可观察。
//
// 断言点：
//   - 响应头 `x-request-id` 不为空
//   - /api/echo 返回的 body.requestId 跟响应头一致
export default defineEventHandler((event) => {
  const fromClient = getHeader(event, "x-request-id");
  const id = fromClient || `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  event.context.requestId = id;
  setHeader(event, "x-request-id", id);
});
