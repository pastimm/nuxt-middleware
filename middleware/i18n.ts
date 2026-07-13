// 命名路由 middleware：i18n / locale 解析。
// 解析路径前缀或 query.lang，选一个 locale 写到 to.meta.locale，page 里可以读。
// 验证：middleware 在不重定向的情况下，能通过 meta 把数据交给 page。
import { defineNuxtRouteMiddleware } from "nuxt/app";

const SUPPORTED = ["en", "zh", "ja"];

export default defineNuxtRouteMiddleware((to) => {
  let lang = (to.query.lang as string) || "";
  if (!SUPPORTED.includes(lang)) {
    // 从 cookie 读一个偏好（SSR 端能拿 cookie）
    const cookie = useRequestHeaders(["cookie"]).cookie || "";
    const m = cookie.match(/preferred-lang=(\w{2})/);
    lang = (m?.[1] as string) || "en";
  }
  (to.meta as Record<string, unknown>).locale = lang;
});
