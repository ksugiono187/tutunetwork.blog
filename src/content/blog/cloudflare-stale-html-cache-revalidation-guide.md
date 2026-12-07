---
title: 'Cloudflare Pages 部署成功却显示旧页面？用版本与响应头定位缓存'
description: '从 Git 提交、部署预览、正式域名与浏览器逐层比对发布版本，读懂 CF-Cache-Status、Age、ETag 和 304，并在确认影响范围后按 URL 清理缓存。'
pubDate: 2026-12-07
category: 'selfhost'
tags:
  - 'Cloudflare Pages'
  - 'HTTP 缓存'
  - '静态部署'
  - 'CDN'
series: 'blog-architecture'
seriesOrder: 6
keyTakeaways:
  - '把预期提交、部署预览与正式域名的发布版本写进同一份记录，再排查浏览器和 CDN。'
  - '用正文标记和响应头共同判读，HIT、Age 或 304 单独出现时只能说明相应的缓存行为。'
  - '确认命中旧内容且源站已更新后，再按受影响 URL 清理，并复测 HTML、站点地图与资源路径。'
---

部署面板显示成功，正式域名却仍显示旧标题。另一个设备能打开新页面，但你的浏览器偶尔回到旧版。先从同一个 URL 提取正文中的版本证据，再查看响应头。直接清缓存会丢掉部分诊断线索，也可能让真正的问题在下一次发布时复现。

## 一、先用三个位置确认发布版本

把预期的 Git 提交号、控制台中该笔生产部署的独立 URL、正式域名放在一起核对。先确认部署记录的环境与提交号，防止把测试分支的预览结果当成生产结果。对有版本端点的站点，读取版本端点后，再用文章标题、发布标记或正文片段核对具体页面。JSON 标记正确只能证明该端点对应的版本，HTML 和 sitemap 也要分别查。 [Cloudflare Pages 预览部署](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

例如更新[机场推荐](/airports/)页面时，发布验收可以同时记录 `/airports/` 的新标题和 sitemap 中的对应条目。如果版本端点显示新提交、正式页面仍显示旧标题，就把调查范围缩到这个页面的交付路径。一次只改变一个条件会更容易复现。

用普通 `GET` 分开保存响应头和正文。以下采用示例域名。Windows 可将 `curl` 写成 `curl.exe`。若第一跳返回 `3xx`，先记录 `Location`，再检查该目标保留的响应头和正文。

```bash
curl -sS --max-time 15 -D page.headers -o page.html https://example.com/airports/
curl -sS --max-time 15 -D release.headers -o release.json https://example.com/build-info.json
```

`/build-info.json` 是一种可选的发布标记端点。没有这个端点的网站可以使用 HTML 中稳定的构建标记或新版本独有的正文片段。对照时保留同一正式网址和请求方式。加随机查询参数会改变请求 URL，有时也会改变缓存键，因此仅适合作为补充实验。

## 二、用响应头和正文交叉判读

| 证据 | 能得出的判断 | 下一步 |
| :--- | :--- | :--- |
| 预览和正式域名都显示旧发布标记 | 当前比对的两条路径都没交付预期版本 | 核对生产分支、提交号、实际构建目录和部署地址 |
| 预览已新、正式域名旧，旧 HTML 返回 `CF-Cache-Status: HIT` | 该正式请求命中缓存，同时正文属于旧版 | 核对正式域名的缓存规则和缓存键。如果上游证实已新，再清理该 URL |
| 正式 URL 的 curl 响应已新，浏览器仍显示旧版 | 差异与浏览器所处路径或本地状态有关 | 在开发者工具看 Network 的来源、重定向和 Service Worker。打开「停用缓存」后复测 |
| 返回 `UPDATING`，随后同一 URL 变新 | 现象符合后台重新验证期间提供旧副本 | 记录首次与恢复时刻，核对 `stale-while-revalidate` 和业务能接受的窗口 |
| 返回 `304` | 某一层判定请求携带的验证器仍匹配，客户端可复用已有正文 | 用不带条件的 GET 取得当前正文，与实际 `ETag` 或 `Last-Modified` 对照 |

`Age` 是缓存年龄相关的信号，和页面发布时间是两条时间线。`HIT` 也可能命中最新版本。Cloudflare 的 `CF-Cache-Status` 描述它所观察到的缓存处理。正式域名返回 `MISS` 或 `DYNAMIC` 但正文仍旧时，继续排查实际后端部署、上游缓存和路由。 [Cloudflare 缓存状态](https://developers.cloudflare.com/cache/concepts/cache-responses/)

## 三、复测 304 与缓存策略

从旧版本保留一个真实 `ETag`，连同外层双引号和可能存在的 `W/` 前缀一起记录。下面的标签只是占位示例，实际应使用先前响应的原值。依次发送带条件和不带条件的 GET，两次都保留响应头。

```bash
curl -sS --max-time 15 -D conditional.headers -o conditional.body -H 'If-None-Match: "release-v1"' https://example.com/airports/
curl -sS --max-time 15 -D current.headers -o current.html https://example.com/airports/
```

如果正式路径已经切到内容有实质变化的新版本，用旧验证器请求一般应收到含新正文的 `200`。同一个正式 URL、同一表示在新旧内容之间复用验证器时，应检查 ETag 的生成方式、内容协商与中间缓存。若该页实际上没有改变，即使整站重新构建，旧验证器仍然可以匹配。 [RFC 9111 缓存重新验证](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3) · [Cloudflare 重新验证说明](https://developers.cloudflare.com/cache/concepts/revalidation/)

缓存策略应按资源用途设定。以固定 URL 发布、需要及时刷新的 HTML 和 sitemap，可以采用 `Cache-Control: no-cache`，允许存储但要求复用前验证。只做部署验收的版本端点可用 `no-store`，要求缓存不存储响应。使用内容哈希文件名的静态资源可以设置较长有效期。核对最终响应头以及 CDN 的缓存规则优先级，确认配置确实应用在正式域名上。 [RFC 9111 响应缓存指令](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2)

## 四、确认上游已新，再清理受影响 URL

先核对预期部署、受影响路径和缓存键，再针对相关 URL 清理。若启用了自定义缓存键，先查看清理方式是否要求同时带上参与构建缓存键的字段。清理后按原测试条件复测，记录正文标记、状态头、检查时间和 sitemap 内容。新标记和新正文都能稳定取回，才算该路径验收完成。 [Cloudflare 按 URL 清理缓存](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-single-file/)

网站和 sitemap 都已经更新、搜索结果仍出现旧标题时，下一轮证据来自搜索引擎的抓取与展示记录。可沿着[Bing 已收录但搜不到的排查流程](/blog/bing-indexed-page-missing-search-diagnostic-guide/)对照实时抓取、索引版本和展示量。
