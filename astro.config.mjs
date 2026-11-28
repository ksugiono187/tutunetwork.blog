import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * 扫描博客源文章 frontmatter 的 pubDate / updatedDate / featured，
 * 用于在生成站点地图时为每篇文章注入精确的 <lastmod> 与优先级权重。
 */
function loadBlogSitemapMeta() {
  const map = new Map();
  const blogDir = path.resolve('./src/content/blog');
  if (!fs.existsSync(blogDir)) return map;

  for (const file of fs.readdirSync(blogDir)) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const slug = file.replace(/\.(md|mdx)$/i, '');
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8');
    const updatedMatch = raw.match(/^updatedDate:\s*['"]?([^\r\n'"]+)['"]?\r?$/m);
    const pubMatch = raw.match(/^pubDate:\s*['"]?([^\r\n'"]+)['"]?\r?$/m);
    const featured = /^featured:\s*true\r?$/m.test(raw);
    const rawDate = updatedMatch?.[1] ?? pubMatch?.[1];
    const parsed = rawDate ? new Date(rawDate) : null;
    const lastmod = parsed && !Number.isNaN(parsed.valueOf()) ? parsed.toISOString() : undefined;
    map.set(slug, { lastmod, featured });
  }
  return map;
}

const blogSitemapMeta = loadBlogSitemapMeta();
const buildTimeDate = new Date();
const buildTimeIso = buildTimeDate.toISOString();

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
      lastmod: buildTimeDate,
      namespaces: {
        news: false,
        xhtml: false,
        image: false,
        video: false,
      },
      filter: (page) => !page.endsWith('/search/'),
      serialize(item) {
        const pathname = new URL(item.url).pathname;

        // 1. 全站最高权重基石页面（Cornerstone Pillar Page）
        if (pathname === '/airports/') {
          return { ...item, priority: 1.0, changefreq: ChangeFreqEnum.DAILY, lastmod: buildTimeIso };
        }
        if (pathname === '/') {
          return { ...item, priority: 0.9, changefreq: ChangeFreqEnum.DAILY, lastmod: buildTimeIso };
        }

        // 2. 主推品牌与核心对比专页
        if (pathname === '/airports/yinxingren/' || pathname === '/airports/compare/') {
          return { ...item, priority: 0.9, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }
        if (pathname.startsWith('/airports/')) {
          return { ...item, priority: 0.8, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }

        // 3. 高价值核心栏目与实用交互实验室
        if (['/reviews/', '/faq/', '/projects/', '/tutorials/', '/apple-id/', '/tools/'].includes(pathname)) {
          return { ...item, priority: 0.8, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }

        // 4. 博客归档枢纽与分页
        if (pathname === '/blog/' || pathname === '/series/') {
          return { ...item, priority: 0.8, changefreq: ChangeFreqEnum.DAILY, lastmod: buildTimeIso };
        }
        if (pathname.startsWith('/blog/page/')) {
          return { ...item, priority: 0.6, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }

        // 5. 独立博客正文：写入每篇真实 pubDate/updatedDate
        if (pathname.startsWith('/blog/')) {
          const slug = pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
          const meta = blogSitemapMeta.get(slug);
          return {
            ...item,
            priority: meta?.featured ? 0.8 : 0.7,
            changefreq: ChangeFreqEnum.MONTHLY,
            lastmod: meta?.lastmod ?? buildTimeIso,
          };
        }

        // 6. 专栏详情与目录聚合
        if (pathname.startsWith('/series/')) {
          return { ...item, priority: 0.7, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }
        if (['/categories/', '/tags/', '/archives/', '/sitemap/'].includes(pathname)) {
          return { ...item, priority: 0.7, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }
        if (pathname.startsWith('/categories/')) {
          return { ...item, priority: 0.6, changefreq: ChangeFreqEnum.WEEKLY, lastmod: buildTimeIso };
        }
        if (pathname.startsWith('/tags/')) {
          return { ...item, priority: 0.5, changefreq: ChangeFreqEnum.MONTHLY, lastmod: buildTimeIso };
        }

        return { ...item, priority: 0.5, changefreq: ChangeFreqEnum.MONTHLY, lastmod: buildTimeIso };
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
