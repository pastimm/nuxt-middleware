// /api/admin：服务端的"权限校验"。在没有 x-admin: superuser 头时
// 返回 403。用来跟 page 层的 /admin（用 route middleware 抛 403）做
// 对照——同一个语义两个执行点都能拦截。
export default defineEventHandler((event) => {
  const admin = getHeader(event, "x-admin");
  if (admin !== "superuser") {
    setResponseStatus(event, 403);
    return {
      ok: false,
      error: "forbidden",
      hint: "set header x-admin: superuser",
    };
  }
  return {
    ok: true,
    admin: true,
    requestId: event.context.requestId ?? null,
    stats: event.context.stats,
  };
});
