---
title: 'GitHub 已推送，网站真的上线了吗？Cloudflare Pages 发布验收与回滚实战'
description: '以 Astro 静态站点为例，串起提交 SHA、Cloudflare 生产部署、关键页面和站点地图的验收，并给出出错后的回滚与 Git 历史收敛步骤。'
pubDate: 2026-12-10
category: 'selfhost'
tags:
  - 'Cloudflare Pages'
  - 'GitHub Actions'
  - '静态部署'
  - '站点运维'
series: 'blog-architecture'
seriesOrder: 7
keyTakeaways:
  - '分别核对远端提交、构建结果、生产版本标记和关键页面。每个证据回答一个不同的发布问题。'
  - '回滚以保留的成功生产部署为目标，完成后核对线上版本、内容和站点地图，再处理仓库里的故障提交。'
  - '将搜索通知放到生产验证之后。并发发布时，先确认哪个提交最终上线，再提交对应 URL。'
---

新增文章或替换图片之后，GitHub 的 `main` 已经有提交，Actions 也显示绿色，但正式域名可能还没切换。有时 JSON 版本标记已经变了，新文章却短暂返回 `404`。维护者需要知道什么时候可以确认上线，什么时候值得等待或回滚，以及回滚之后如何让 Git 仓库和实际站点重新对齐。本文用 GitHub 连接 Cloudflare Pages 的 Astro 站点说明这些操作。

## 一、为每次发布记录同一笔提交

发版前先记录完整 SHA、生产分支、预期变化和上一笔健康发布。例如，这次变更是给[机场推荐](/airports/)补一张品牌 Logo，验收范围就包括推荐列表、该品牌详情，以及浏览器实际请求的图片 URL。若这次发布新增文章，再加入文章 canonical 和站点地图条目。上一笔健康发布也应记录之前看到的生产 SHA 和部署记录，出问题时才知道应该回到哪里。

| 检查层 | 最低验收证据 | 绿灯代表什么 |
| :--- | :--- | :--- |
| GitHub | `main` 指向预期 SHA，提交包含此次变更的文件 | 远端收到正确的源代码 |
| 构建 | 对应 SHA 的构建和回归检查通过 | 该版本生成了通过检查的产物 |
| Cloudflare Pages | 生产环境显示与预期 SHA 对应的部署记录 | 可以在面板定位本次生产部署 |
| 正式域名 | 版本标记、关键页面和关键资源均符合预期 | 正式域名在实际观测条件下交付了此次变更 |
| 搜索通知 | 核验部署之后，记录所提交的 URL 和接收状态 | 搜索引擎收到变更通知，随后仍有抓取和展示环节 |

如果 GitHub Actions 的职责是验证代码，而 Cloudflare Pages 的生产构建由自己的 Git 集成触发，两者可能并行执行。Actions 通过后需要另外看线上。要在验证通过之后才部署，应在工作流或部署规则里配置这个顺序。面板中也要核对环境和分支，预览地址与正式域名可能展示不同版本。 [Cloudflare Pages 的 Git 集成](https://developers.cloudflare.com/pages/configuration/git-integration/) · [Cloudflare Pages 预览部署](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

## 二、上线时验证版本、正文与发现入口

为静态站点生成一个轻量的版本端点，例如 `/build-info.json`，返回构建实际使用的完整 SHA。在构建时从部署环境或实际检出的 Git 版本取值，避免在工作流中读取到触发事件的默认分支 SHA。JSON 标记可以设置 `Cache-Control: no-store`。本地打包时如果无法读取对应提交，应暴露明确定义的缺失值，便于发布检查终止。版本端点只提供识别发布所需的信息。

拿到版本值后，再验证具体变更是否可见。示例以已有版本端点的站点为前提，用 PowerShell 7 对一篇新文章做只读验收。运行前替换域名、实际提交 SHA 和文章路径。`sitemap-0.xml` 是此示例站点的明细文件，使用不同生成器的网站应从实际站点地图索引找对应的子文件。

```powershell
$site = 'https://example.com'
$expected = '替换为待发布的完整提交 SHA'
$articleUrl = "$site/blog/new-article/"

$version = Invoke-RestMethod -Uri "$site/build-info.json" -TimeoutSec 15
if ($version.commit -ne $expected) { throw '正式域名尚未交付预期提交' }

$page = Invoke-WebRequest -Uri $articleUrl -TimeoutSec 15
if ([int]$page.StatusCode -ne 200 -or
    -not $page.Content.Contains('rel="canonical" href="' + $articleUrl + '"')) {
    throw '新文章状态或 canonical 不符合预期'
}

$response = Invoke-WebRequest -Uri "$site/sitemap-0.xml" -TimeoutSec 15
[xml]$sitemap = $response.Content
$urls = @($sitemap.urlset.url | ForEach-Object { [string]$_.loc })
if ($articleUrl -notin $urls) { throw '新文章尚未出现在站点地图' }
```

上面的 canonical 检查匹配这类静态站点预期输出的属性顺序和双引号。模板格式可能变化时，维护者应通过 HTML 解析器读取属性，再比对最终 URL。对于图片发布，还要请求页面中实际引用的资源路径，确认状态码和文件类型。关键原图可以进一步比较文件哈希。若版本已匹配但页面或图片仍有异常，先记录正式 URL 的状态、响应头与正文，结合[Cloudflare 旧页面和缓存排查](/blog/cloudflare-stale-html-cache-revalidation-guide/)分辨边缘缓存和路由问题。

## 三、什么时候等待，什么时候回滚

先确认用户影响。生产标记仍是上一版，旧页面又正常，通常可以在团队设定的等待窗口内继续观察部署记录。设定等待窗口时参考自己项目的正常构建耗时，避免一发现版本未切换就重复触发。若新版本已上线，关键入口、图片或核心功能持续错误，而且旧成功部署可用，应根据影响决定是尽快恢复还是在当前版本补修。

下面是一段演练时间线，时间和提交都是示例。它说明应在哪个观察点改变处理方式。

| 时间 | 看到的现象 | 处理动作 |
| :--- | :--- | :--- |
| 20:00 | 推送提交 B，首页仍显示健康版本 A | 记录开始时间、B 的变更范围和 A 的生产部署记录 |
| 20:03 | Actions 检查通过，正式域名仍交付 A | 查看 Pages 构建状态，继续按发布窗口等候 |
| 20:06 | 正式域名已交付 B，新文章正常，首页关键图片持续返回 `404` | 记录确切路径和图片请求，核对是否为已知变更，同时确认 A 可回滚 |
| 20:08 | 多次取回都失败，业务页面受影响 | 在 Pages 控制台将生产切回 A，随后从正式网址复查 |
| 20:11 | 版本恢复为 A，关键路径正常 | 保留故障证据，开修复分支，使下一次发布包含已修复的内容 |

在 Cloudflare 控制台进入 **Workers & Pages → 对应项目 → Deployments**，找到已成功且仍保留的生产部署，使用该部署的回滚操作。预览部署无法作为 Pages 的回滚目标。回滚完成后，先核对预期旧 SHA，再分别检查关键正文、图片、重定向和站点地图。静态产物回滚后，还需要核对外部 API 与持久化数据处于什么状态。保存事故发生和恢复时刻，以便区分版本切换、缓存刷新与后端恢复。 [Cloudflare Pages 回滚文档](https://developers.cloudflare.com/pages/configuration/rollbacks/)

## 四、恢复线上之后，让仓库回到可持续发布的状态

Pages 切回历史产物以后，GitHub 的 `main` 仍包含刚才推送的改动。此时若下一次构建继续部署同样的代码，旧问题可能重现。应明确下一笔发布是修复故障，还是通过一个新的反向提交撤销问题变更。对共享分支，`git revert` 会创建可审查的新提交，协作者仍能看到发生过哪些变更。

若确认问题来自一笔普通的非合并提交，可在最新 `main` 对应的修复分支审查该提交，再反向提交并进行完整构建。合并提交、修改外部状态的发布以及互相依赖的多笔提交，需要先核对主线与恢复范围。内容站也应确认其他同批次新增的文章是否会被一并撤销。通过原有审查流程发布后，再在正式域名核对新的修复 SHA 和关键页面。 [Git revert 手册](https://git-scm.com/docs/git-revert)

## 五、让搜索通知跟随已经验证的生产版本

本站的自动流程在验证成功后，重新构建该次提交对应的站点地图，再等待正式域名返回相同 SHA 与预期的 URL 清单。连续推送时，前一笔发布可能被更近期的版本取代。记录实际验收的版本，随后提交与该版本相符的新增、更新或移除 URL。回滚时同样先确认正式内容，再根据 URL 的实际变化处理发现与抓取。IndexNow 返回成功代表通知收到，Bing 会继续按自己的流程抓取、评估和决定展示。 [本站发布通知工作流](https://github.com/ksugiono187/tutunetwork.blog/blob/main/.github/workflows/indexnow.yml) · [IndexNow 官方说明](https://www.indexnow.org/faq)

连续发布时，可以用这条规则检查自己的自动化。假设 B 新增一篇文章，随后 C 修改这篇文章的路径，而 B 的检查比 C 更晚结束。如果正式域名最终交付 C，就应按 C 的最终规范地址和实际 URL 变化发送通知。即使两次构建均已通过，B 的任务等待不到 B 版本时，也应把这次跳过写进日志。对站点地图建议从 XML 解析 `loc`，按验收需求核对 URL 集合和有意义的 `lastmod`，不依赖文件缩进或条目排序。若正式页面已正常但地图仍旧，先核对地图索引指向的明细文件及其响应头，再继续自动提交。

每次发布留下这几项就有记录可查。保存预期 SHA、线上实际 SHA、关键页面状态和恢复目标。出问题时再补上开始与恢复时间、最小复现和处理决定。下次看到「构建成功但页面不对」时，可以沿用同一份验收记录，快速找出发布在哪一步停住。
