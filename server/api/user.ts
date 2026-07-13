// /api/user：返回一个普通 JSON，主要用来证明"server middleware 跑完之后
// 普通 handler 能正常返回 JSON，并保留所有 middleware 注入的 header"。
export default defineEventHandler((event) => {
  const query = getQuery(event);
  return {
    id: Number(query.id) || 1,
    name: "alice",
    roles: ["reader"],
    requestId: event.context.requestId ?? null,
    now: new Date().toISOString(),
  };
});
