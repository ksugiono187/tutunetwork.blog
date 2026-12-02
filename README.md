# 菟菟博客 (`tutunetwork.blog`) 主站框架

基于 **Astro 7 + TypeScript + Tailwind CSS v4 + MDX** 构建的现代化个人主站博客框架。围绕**极速首屏、强类型内容管理、高可读双栏阅读体验、开放订阅与模块化扩展**设计。

## 核心特性

- **极速静态内核 + 岛屿扩展**：默认输出零冗余运行时 JS 的语义 HTML；可随时按需挂载交互组件（Islands）。
- **Zod 强类型内容层 (`src/content.config.ts`)**：支持 `.md` 与 `.mdx`，构建期自动校验标题、摘要、日期、分类、标签、专栏、精选与草稿状态。
- **高可读文章阅读体验**：
  - 顶部阅读进度条 + 桌面端右侧吸顶跟随目录（Scroll-Spy）+ 移动端折叠目录
  - 中英文混合字数统计与阅读时长估算（`estimateReadingStats`）
  - Shiki 浅色/深色双主题代码高亮 + 语言标识 + 一键复制按钮
  - 核心要点速览 (`keyTakeaways`)、系列专栏章节导览、上下篇与同主题延伸阅读
  - 开箱即用的 MDX 组件：`<Callout />`、`<LinkCard />`、`<Steps />`
- **完整信息架构**：
  - `/` 首页（主站介绍 + 站内统计卡 + 精选置顶 + 分类/专栏导览 + 最新发布 + 工具扩展槽）
  - `/blog/` 文章库（实时分类筛选、关键字过滤、分页 `/blog/page/[page]/`）
  - `/categories/` & `/categories/[category]/` 分类体系
  - `/tags/` & `/tags/[tag]/` 标签云与标签页
  - `/series/` & `/series/[series]/` 专题专栏系统
  - `/archives/` 按年份与月份分组的时间归档
  - `/projects/` 工具与项目实验室扩展入口
  - `/friends/` 友情链接与交换说明
  - `/about/` 关于本站与写作原则
  - `/search/` 独立搜索页 + 全局 `⌘K` / `Ctrl+K` / `/` 命令面板检索
- **SEO 与开放协议**：`/rss.xml`、`/sitemap-index.xml`、`/robots.txt`、`/search-index.json`、OpenGraph、JSON-LD 结构化数据、Giscus 评论适配器。

## 目录结构

```text
├── public/
│   ├── favicon.png              # 站点标签页图标
│   ├── robots.txt               # 搜索引擎爬虫规则
│   └── images/tutu-logo.png     # 菟菟博客品牌 Logo 与头像
├── src/
│   ├── config/
│   │   ├── site.ts              # 站点基础信息、作者简介、社交链接、Giscus 评论配置
│   │   ├── navigation.ts        # 顶部主导航与页脚栏目配置
│   │   ├── taxonomy.ts          # 分类与专题专栏元数据（名称、简介、配色）
│   │   ├── friends.ts           # 友情链接列表与交换信息
│   │   └── projects.ts          # 工具与项目展示配置
│   ├── content/blog/            # 存放 .md / .mdx 博客文章
│   ├── content.config.ts        # Content Layer 与 Zod Schema 定义
│   ├── components/              # UI、布局、搜索与 MDX 组件
│   ├── layouts/                 # BaseLayout 与 ArticleLayout
│   ├── pages/                   # 全站路由与静态端点
│   ├── styles/global.css        # Tailwind v4 样式与浅色/深色主题变量
│   └── utils/                   # 集合聚合、阅读统计、日期与配色辅助函数
└── astro.config.mjs             # Astro 集成与 Markdown 配置
```

## 常用命令

> 如果 Windows PowerShell 提示禁止运行脚本，可以使用 `pnpm.cmd` 或在 `cmd` 中执行：

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器（默认 http://localhost:4321）
pnpm dev

# 运行 Astro / TypeScript 类型检查
pnpm check

# 类型检查 + 构建生产静态产物（输出到 dist/）
pnpm build

# 本地预览生产构建结果
pnpm preview
```

## 快速定制指南

1. **修改站点信息**：编辑 `src/config/site.ts`（站名、域名、个人简介、邮件、Giscus 评论配置）。
2. **自定义导航与页脚**：编辑 `src/config/navigation.ts`。
3. **新增文章**：在 `src/content/blog/` 下新增 `.md` 或 `.mdx` 文件（可先删掉示例文章，或参考它们编写）。
4. **开启评论**：在 `src/config/site.ts` 的 `comments` 中填入你的 GitHub Discussions / Giscus 参数并将 `enabled` 设为 `true`。

## 内容检查与发布验证

项目固定使用 Node.js 24 和 `package.json` 指定的 pnpm 版本。安装时使用 `pnpm install --frozen-lockfile`。

- `pnpm test`：运行检测逻辑、正文内链检查器、站点地图日期与发布验证的回归测试，不向 IndexNow 发请求。
- `pnpm check:content`：构建前检查文章正文的 `/airports/` 上下文文字链接，代码示例、注释和孤立链接不计入。
- `pnpm build`：依次执行正文检查、Astro 类型检查、静态构建和生成页面检查。缺少正文核心内链、失效站内链接/图片/锚点、重复标题、缺少描述或 H1 数量异常都会导致命令失败。
- `pnpm check:site`：单独检查已有 `dist/`；它不能代替重新构建。
- `pnpm indexnow:dry`：仅预览本地站点地图对应的提交内容，不访问收录接口。

这些检查只能验证可自动识别的结构，正文语义、图片真实性与测评数据仍需人工审校。HTML 链接检查不验证第三方网站或所有运行时网络接口。

站点地图只为博客文章使用 frontmatter 中记录的 `updatedDate` 或 `pubDate`。修改文章正文后应更新 `updatedDate`；没有可靠内容日期的栏目页省略 `lastmod`，不使用构建时间充当内容更新时间。`/sitemap.xml` 保留为指向标准分片的兼容索引。

GitHub 的 **Validate site** 工作流在推送和拉取请求中执行测试与完整构建。Cloudflare Pages 的构建命令也应为 `pnpm build`，确保相同检查在发布前执行；GitHub 检查本身不会自动更改分支保护或托管平台设置。

IndexNow 自动流程在主分支的 **Validate site** 推送检查成功后启动，检出该次检查的确切提交，再构建期望站点地图。提交前同时核对生产域名的公开验证文件、`/build-info.json` 提交号，以及站点地图的 URL 与记录日期。最多等待十分钟；版本未匹配、文件被拦截或站点地图仍旧时，流程失败并停止提交。显式指定 URL 也不会跳过线上验证。

`/build-info.json` 只包含公开 Git 提交号，优先读取 Cloudflare Pages 的 `CF_PAGES_COMMIT_SHA`，其次使用构建检出的 Git HEAD；不可确定时返回 null，不假定部署成功。该端点不进入站点地图。静态缓存规则放在 `public/_headers` 中。

需要手工验证某次发布时，在构建该提交后运行：

```bash
node scripts/submit-indexnow.mjs --from-live --expected-commit=<完整40位提交号> --expected-sitemap=dist/sitemap-0.xml --wait-seconds=600
```

直接运行 `pnpm indexnow` 是人工提交模式，仅校验线上验证文件和站点地图可读性，不证明线上是当前本地提交；需要版本保证时使用上面的显式参数或 GitHub 发布验证流程。IndexNow 接受通知也不代表搜索引擎保证收录。
