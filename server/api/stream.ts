// /api/stream：流式响应。验证 server middleware 跑完之后，handler 还能
// 用 event.node.res.write 真正分块写入，并且 setHeader 的值能落到响应头。
export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "text/plain; charset=utf-8");
  setHeader(event, "X-Stream", "true");

  const res = event.node.res;
  const chunks = ["first", "second", "third", "done"];
  let i = 0;
  return new Promise<void>((resolve) => {
    const timer = setInterval(() => {
      if (i < chunks.length) {
        res.write(`${chunks[i]}\n`);
        i += 1;
      } else {
        clearInterval(timer);
        res.end();
        resolve();
      }
    }, 20);
  });
});
