import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { verifiedBlogMetadata, withVerifiedLastmod } from './scripts/lib/content.mjs';

const blogSitemapMeta = verifiedBlogMetadata();

/**
 * `@astrojs/sitemap` 仅在 `astro build` 时输出 `dist/sitemap-index.xml` 与 `dist/sitemap-0.xml`；
 * 添加此轻量级 Vite dev 中间件，确保本地 `astro dev` 预览点击按钮也能直接正常预览 XML。
 */
function serveBuiltSitemapsInDev() {
  return {
    name: 'serve-built-sitemaps-in-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        if (cleanUrl === '/sitemap-index.xml' || cleanUrl === '/sitemap-0.xml') {
          const filePath = path.resolve('./dist', cleanUrl.slice(1));
          if (fs.existsSync(filePath)) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.end(fs.readFileSync(filePath, 'utf8'));
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  site: 'https://tutunetwork.blog',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      namespaces: {
        news: false,
        xhtml: false,
        image: false,
        video: false,
      },
      filter: (page) => !page.endsWith('/search/') && !page.endsWith('/build-info.json'),
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const datedItem = withVerifiedLastmod(item, blogSitemapMeta);

        // 1. 全站最高权重基石页面（Cornerstone Pillar Page）
        if (pathname === '/airports/') {
          return { ...datedItem, priority: 1.0, changefreq: ChangeFreqEnum.DAILY };
        }
        if (pathname === '/') {
          return { ...datedItem, priority: 0.9, changefreq: ChangeFreqEnum.DAILY };
        }

        // 2. 主推品牌与核心对比专页
        if (pathname === '/airports/yinxingren/' || pathname === '/airports/compare/') {
          return { ...datedItem, priority: 0.9, changefreq: ChangeFreqEnum.WEEKLY };
        }
        if (pathname.startsWith('/airports/')) {
          return { ...datedItem, priority: 0.8, changefreq: ChangeFreqEnum.WEEKLY };
        }

        // 3. 高价值核心栏目与实用交互实验室
        if (['/reviews/', '/faq/', '/projects/', '/tutorials/', '/apple-id/', '/tools/'].includes(pathname)) {
          return { ...datedItem, priority: 0.8, changefreq: ChangeFreqEnum.WEEKLY };
        }

        // 4. 博客归档枢纽与分页
        if (pathname === '/blog/' || pathname === '/series/') {
          return { ...datedItem, priority: 0.8, changefreq: ChangeFreqEnum.DAILY };
        }
        if (pathname.startsWith('/blog/page/')) {
          return { ...datedItem, priority: 0.6, changefreq: ChangeFreqEnum.WEEKLY };
        }

        // 5. 独立博客正文：写入每篇真实 pubDate/updatedDate
        if (pathname.startsWith('/blog/')) {
          const slug = pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
          const meta = blogSitemapMeta.get(slug);
          return {
            ...datedItem,
            priority: meta?.featured ? 0.8 : 0.7,
            changefreq: ChangeFreqEnum.MONTHLY,
          };
        }

        // 6. 专栏详情与目录聚合
        if (pathname.startsWith('/series/')) {
          return { ...datedItem, priority: 0.7, changefreq: ChangeFreqEnum.WEEKLY };
        }
        if (['/categories/', '/tags/', '/archives/', '/sitemap/'].includes(pathname)) {
          return { ...datedItem, priority: 0.7, changefreq: ChangeFreqEnum.WEEKLY };
        }
        if (pathname.startsWith('/categories/')) {
          return { ...datedItem, priority: 0.6, changefreq: ChangeFreqEnum.WEEKLY };
        }
        if (pathname.startsWith('/tags/')) {
          return { ...datedItem, priority: 0.5, changefreq: ChangeFreqEnum.MONTHLY };
        }

        return { ...datedItem, priority: 0.5, changefreq: ChangeFreqEnum.MONTHLY };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss(), serveBuiltSitemapsInDev()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: false,
    },
  },
});
