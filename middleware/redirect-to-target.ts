// 命名 route middleware：在 prerender 阶段把请求重定向到 /static-target。
//
// 这个 case 想暴露的事实：
//   - prerender 时 Nitro 会真跑 route middleware，navigateTo 的目标会被
//     烘焙成一个 122 字节的 <meta http-equiv="refresh"> HTML
//   - 部署后请求 /static-source 时，平台直接吐这份 HTML，浏览器自动跳到
//     /static-target
//   - 跟"运行时 302"完全不同的路径，但用户最终看到的视觉效果一致
import { defineNuxtRouteMiddleware, navigateTo } from "nuxt/app";

export default defineNuxtRouteMiddleware(() => {
  return navigateTo("/static-target");
});
