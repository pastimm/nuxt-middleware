// 记录每个请求的方法 / 路径 / requestId，并把计数累加到全局 counter 上。
// 这条放在最后，是为了证明前面所有 middleware 已经把 context 填好了：
// 此处能直接读到 event.context.requestId（由 00 注入）。
//
// 断言点：
//   - /api/stats 返回的 counter 与实际请求数一致（在同进程内单调递增）
//   - /api/stats 返回的 lastRequest.method/lastRequest.path 反映"刚才那条"
export interface RequestLog {
  count: number;
  lastRequest: { method: string; path: string; requestId: string | null; at: string } | null;
}

const stats: RequestLog = {
  count: 0,
  lastRequest: null,
};

// 通过 event.context 把 stats 暴露出去，server handler 可以直接读。
declare module "h3" {
  interface H3EventContext {
    requestId: string;
    stats: RequestLog;
    middlewareHit: string;
  }
}

export default defineEventHandler((event) => {
  event.context.stats = stats;
  stats.count += 1;
  stats.lastRequest = {
    method: getMethod(event),
    path: getRequestURL(event).pathname,
    requestId: event.context.requestId ?? null,
    at: new Date().toISOString(),
  };
});
