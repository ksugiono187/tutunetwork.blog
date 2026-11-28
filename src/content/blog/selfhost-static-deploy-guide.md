---
title: '菟菟博客上线部署指南：Cloudflare Pages、Vercel 与 Nginx'
description: '介绍如何将 Astro 构建生成的静态站点零成本部署到边缘 CDN 或自托管 Nginx 服务器，并附带缓存策略参考。'
pubDate: 2026-11-24
category: selfhost
tags:
  - Cloudflare Pages
  - Nginx
  - 部署上线
keyTakeaways:
  - 'pnpm build 会依次执行 astro check 类型检查与静态页面构建，输出目录为 dist/。'
  - '静态产物无需 Node.js 线上进程，天然具备高并发承载能力与零冷启动延迟。'
---

当你在本地完成文章撰写与配置定制后，只需一条命令即可生成完整的静态主站产物：

```bash
pnpm build
```

构建完成后，所有页面、RSS 订阅源（`rss.xml`）、站点地图（`sitemap-index.xml`）及站内搜索索引（`search-index.json`）都会打包输出至 `dist/` 目录。

## 方案一：Cloudflare Pages（推荐）

Cloudflare Pages 提供全球边缘节点与极佳的静态缓存表现：

- **Build command**：`pnpm build`
- **Build output directory**：`dist`
- **环境变量**：`NODE_VERSION=24`（或与本地一致的 Node LTS 版本）

绑定自定义域名 `tutunetwork.blog` 后，即可自动获得免费 SSL 证书与 HTTP/3 支持。

## 方案二：自托管 Nginx 配置参考

如果你拥有自己的 VPS 或家庭服务器，可以直接将 `dist/` 同步至服务器并配置 Nginx：

```nginx
server {
    listen 443 ssl http2;
    server_name tutunetwork.blog www.tutunetwork.blog;

    root /var/www/tutunetwork.blog/dist;
    index index.html;
    error_page 404 /404.html;

    location /_astro/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ =404;
    }
}
```

以上配置利用了 Astro 对 `/_astro/` 静态资源的哈希指纹命名特性，实现长效强缓存的同时保证文章更新即时生效；若日常拉取 GitHub 构建依赖或访问海外云端控制台遇到跨境网络波动，也可以前往本站 [机场推荐](/airports/) 页面选择更稳定的开发专用节点线路。
