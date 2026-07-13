// /api/health：维护模式下唯一不被 03-maintenance 短路的端点。
// 用来验证"server middleware 能基于 path 选择性短路"。
export default defineEventHandler((event) => {
  return {
    status: "ok",
    requestId: event.context.requestId ?? null,
    ts: Date.now(),
  };
});
