// /api/stats：返回 05-request-logger 累积的请求计数和最后请求信息。
// 这条接口本身的执行也证明：handler 能直接读到 server middleware 写进
// event.context 的对象（跨 middleware 共享状态）。
export default defineEventHandler((event) => {
  return {
    stats: event.context.stats,
    requestId: event.context.requestId ?? null,
  };
});
