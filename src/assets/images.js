/**
 * 静态图片资源统一入口。
 *
 * 说明：
 * 1. 每个 `new URL()` 必须写成字面量，Vite 才能在构建期完成静态分析、生成带 hash 的资源地址；
 *    因此不使用循环或动态拼接，避免资源退化为运行时字符串。
 * 2. 图片在此集中导出，页面只引用语义化名称，避免同一张图在多个页面重复解析、重复维护。
 */

// 首页轮播图
export const bannerImages = [
  new URL('./images/picture01.jpg', import.meta.url).href,
  new URL('./images/picture02.jpg', import.meta.url).href,
  new URL('./images/picture03.jpg', import.meta.url).href,
]

// 书单封面已改由 `src/data/covers.js` 按书名实时生成（一本一图、不再循环复用），
// 目录内的 book-1 ~ book-10.png 作为历史素材保留，但不再被打包引用。

// 页面通用图标
export const phoneApp = new URL('./images/phone-app.png', import.meta.url).href
export const serviceBanner = new URL('./images/Man-service.png', import.meta.url).href

// 第三方登录图标
export const alipayLogin = new URL('./images/zfb-login.png', import.meta.url).href
export const wechatLogin = new URL('./images/vx-login.png', import.meta.url).href
export const qqLogin = new URL('./images/qq-login.png', import.meta.url).href
