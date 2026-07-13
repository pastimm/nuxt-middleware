// 全局 server middleware：每个进 Nitro 的请求都会先过这里。
// 这里做两件事：
//   1. 给所有响应挂一个标记头，证明 middleware 确实在请求管线里跑了——
//      这就是"middleware 由 Nitro runtime 处理、不需要平台生成独立 route"
//      的可观察信号。
//   2. 把请求里带过来的自定义 header `x-inject-request` 复制一份挂到响应，
//      用来端到端验证 server middleware 在 Nitro handler 内能读写 header。
//   3. 把标记也写到 event.context.middleware，让下游 handler 能从 context
//      直接读到"middleware 跑过了"——这是和"读响应头"互补的另一种断言路径。
export default defineEventHandler((event) => {
  setHeader(event, "x-middleware-hit", "global");
  const inbound = getHeader(event, "x-inject-request");
  if (inbound) {
    setHeader(event, "x-inject-echo", inbound);
  }
  event.context.middlewareHit = "global";
});
