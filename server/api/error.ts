// /api/error：handler 主动抛 500。验证 server middleware 跑完之后，
// handler 抛错时 Nitro 仍然能正常返回错误响应（而不是把 catch-all
// function 整个搞挂）。
export default defineEventHandler(() => {
  throw createError({
    statusCode: 500,
    statusMessage: "intentional fixture error",
  });
});
