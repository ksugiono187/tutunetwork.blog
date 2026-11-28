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
