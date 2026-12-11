---
title: 'Sitemap 的 lastmod 应该怎么写？从规范网址到搜索通知的验收方法'
description: '用静态博客的发布场景解释 sitemap 索引、文章更新时间、canonical 与 IndexNow，附站点地图检查脚本和后台排查顺序。'
pubDate: 2026-12-11
category: 'engineering'
tags:
  - '技术 SEO'
  - '站点地图'
  - 'IndexNow'
series: 'blog-architecture'
seriesOrder: 8
keyTakeaways:
  - '从正式页面的 canonical 建立 sitemap 清单，避免同一内容通过多个入口重复列出。'
  - '文章 lastmod 随实质内容更新。重复构建或共用样式调整不应刷新所有文章日期。'
  - '发布后先验证正式 URL 和 sitemap，再通知搜索引擎。站长工具的发现、抓取与展示需要分别核对。'
---

静态博客每次部署都会重新生成 XML。文件刚刚构建了两次，里面的文章却可能一篇都没改。如果把本次构建时间写到每个 URL 的 `lastmod`，搜索引擎就很难用这列判断哪些页面真的有新内容。正确的做法从页面的正式网址和实际更新时间开始，再验证这两个信息是否出现在生产站点地图里。

## 一、站点地图索引和网页清单是两层

`sitemapindex` 里的 `<loc>` 指向子站点地图，`urlset` 里的 `<loc>` 才是页面地址。两个索引地址可以指向同一份 `urlset`。在站长后台看到两行成功、每行各发现 158 个 URL 时，要先看它们的子地图是否重合，再判断独立页面数。直接相加会把同一条地址统计两遍。公开一个稳定的主索引就够用，兼容性入口可以继续响应曾经提交过的地址。 [Sitemaps 协议](https://www.sitemaps.org/protocol.html) · [Google 站点地图索引说明](https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps)

在页面层，应把公开、可索引、期望成为规范地址的 URL 放进清单。例如本站的[机场推荐](/airports/)以末尾带斜杠的正式地址发布。站内链接、HTML `canonical` 和 XML `<loc>` 应采用同一个形式。只用于站内查询的搜索页可以用 `noindex`，同时从 XML 排除。还应让爬虫能够看到这条 `noindex`，因为抓取被 robots.txt 拦住时，页面里的规则可能无法被识别。 [Google noindex 说明](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

## 二、根据修改的内容决定 lastmod

| 发生的变化 | 页面日期怎么处理 |
| :--- | :--- |
| 新发文章 | 用文章真实发布时间作为起点 |
| 更正关键统计、增加可复算数据、更新使用步骤 | 用实质修改日期，并在文章里呈现必要的修订说明 |
| 全站重新构建，页面内容一致 | 沿用原来的文章日期 |
| 只改共用背景、页脚样式或打包产物文件名 | 保留各篇文章原日期 |
| 找不到可靠的非文章页面修改日期 | 暂时省略该项 `lastmod`，等有可追溯的日期再填 |

对于内容文章，一个可维护的做法是优先采用作成实质修订时记录的 `updatedDate`，否则使用 `pubDate`。校验日期有效且修订时间不早于首次发布。如果只掌握日期，按日期写入即可。若填写具体时间，则保留时区偏移或明确使用 UTC。发布系统也应理解 sitemap 索引自身的 `lastmod` 与子清单中每个页面的 `lastmod` 分别描述不同对象。 [Google Sitemap 日期说明](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Bing Sitemap 建议](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/)

## 三、用一次只读检查找出常见不一致

以下为 PowerShell 7 示例，先从索引选出子地图，再验证重要文章。运行前替换示例域名和路径。大型站点可把同样的步骤用于全部子地图，核对 URL 去重、正式主机与路径。脚本仅发出读取请求。

```powershell
$site = 'https://example.com'
$articleUrl = "$site/blog/example/"
[xml]$index = (Invoke-WebRequest -Uri "$site/sitemap-index.xml").Content
$childUrl = @($index.sitemapindex.sitemap | ForEach-Object { [string]$_.loc })[0]
if (-not $childUrl) { throw '索引没有列出子站点地图' }
[xml]$child = (Invoke-WebRequest -Uri $childUrl).Content
$entries = @($child.urlset.url | Where-Object { [string]$_.loc -eq $articleUrl })
if ($entries.Count -ne 1) { throw '目标 URL 缺失或重复' }
$entry = $entries[0]
$page = Invoke-WebRequest -Uri $articleUrl
[pscustomobject]@{
  Status = [int]$page.StatusCode
  FinalUrl = $page.BaseResponse.RequestMessage.RequestUri.AbsoluteUri
  SitemapUrl = [string]$entry.loc
  Lastmod = [string]$entry.lastmod
}
```

脚本结果出来后，再查看该页源码中的 `rel="canonical"` 和机器人标记。`FinalUrl` 与 `<loc>` 不同时，先检查重定向是否出自预期配置。比如旧文章 `/blog/old/` 已经迁移到 `/blog/new/`，应检查旧地址的跳转、目标的 canonical、站内正文链接和 sitemap 是否一起更新。逐页核对响应内容时，还可以确认没有把返回 `200` 的通用错误页误记为文章。 [Google 规范网址指南](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

## 四、部署以后看哪张报表

先在正式域名确认文章正文与 XML 都已经切换到预期版本。已知有效 sitemap 通常会被搜索引擎重新读取。少量 URL 更新时，IndexNow 可以发送变更通知。使用版本标记的静态站可以把通知放在正式页面和站点地图通过验收之后。若两次发布很接近，应以正式域名实际交付的版本决定要通知哪些 URL。 [IndexNow 官方问答](https://www.indexnow.org/faq) · [站点发布验收与回滚](/blog/cloudflare-pages-release-verification-rollback-runbook/)

后台排查时区分三个问题。网站地图报告回答 XML 是否被读取、发现多少条。URL 检查回答某个页面的最近抓取及索引状态。搜索表现回答页面是否在指定时间产生展示。如果 sitemap 成功但某个页面没有展示，先按具体页面核对抓取时间和 canonical，再用相同搜索条件对照。重复提交 XML 无法单独确认缺少展示的原因。 [Bing 站点地图说明](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed) · [Bing 抓取、索引与展示排查](/blog/bing-indexed-page-missing-search-diagnostic-guide/)
