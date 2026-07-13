// 极简的内存计数限流：每秒内同一 IP 最多 60 次请求，超过返回 429。
//
// 注意：这是 fixture 用的"假"限流——平台实际部署时实例是无状态的，内存计数
// 不跨实例。这里只是用来验证 server middleware 的另一个能力：
//   - 跨请求共享状态（同一 Nitro 进程内）
//   - 多次请求下 x-ratelimit-remaining 递减
//
// 断言点：
//   - 同一 IP 连发 61 次请求时，第 61 次返回 429
//   - 429 响应里仍然有 x-middleware-hit: global（说明 01 已经先跑过）
//   - x-ratelimit-remaining 在前 60 次响应里递减
const windowMs = 1000;
const maxPerWindow = 60;
const buckets = new Map<string, { count: number; resetAt: number }>();

export default defineEventHandler((event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(ip, bucket);
  }
  bucket.count += 1;
  const remaining = Math.max(0, maxPerWindow - bucket.count);
  setHeader(event, "x-ratelimit-limit", String(maxPerWindow));
  setHeader(event, "x-ratelimit-remaining", String(remaining));
  setHeader(event, "x-ratelimit-reset", String(Math.ceil(bucket.resetAt / 1000)));

  if (bucket.count > maxPerWindow) {
    setResponseStatus(event, 429);
    return {
      error: "rate_limited",
      retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
});
