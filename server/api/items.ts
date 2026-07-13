// /api/items：一个简单的列表接口。可以靠 query.seed 控制返回数量，
// 用来验证 server middleware 跑完之后 handler 的 query 解析与响应能力。
export default defineEventHandler((event) => {
  const seed = Number(getQuery(event).seed) || 5;
  const items = Array.from({ length: Math.min(Math.max(seed, 1), 20) }, (_, i) => ({
    id: i + 1,
    label: `item-${i + 1}`,
  }));
  return {
    count: items.length,
    items,
    requestId: event.context.requestId ?? null,
  };
});
