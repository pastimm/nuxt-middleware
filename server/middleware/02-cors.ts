// CORS 预检 + 普通 CORS 头。验证两件事：
//   1. 普通 GET/POST 响应都带 Access-Control-Allow-Origin: *，让跨域
//      客户端能直接调 API。
//   2. OPTIONS 预检请求被 server middleware 短路直接返回——这是"server
//      middleware 能结束请求、不进入真实 handler"的可观察信号。
//
// 断言点：
//   - GET /api/echo 响应头含 access-control-allow-origin: *
//   - OPTIONS /api/echo 返回 204，body 为空，且不再执行 echo handler
export default defineEventHandler((event) => {
  setHeader(event, "Access-Control-Allow-Origin", "*");
  setHeader(event, "Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  setHeader(event, "Access-Control-Allow-Headers", "Content-Type, x-inject-request, x-request-id, x-admin");

  if (getMethod(event) === "OPTIONS") {
    setResponseStatus(event, 204);
    event.node.res.end();
  }
});
