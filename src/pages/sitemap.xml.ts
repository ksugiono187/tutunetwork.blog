import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '@/config/site';

/**
 * 兼容部分爬虫与站长平台默认提交 `/sitemap.xml` 的习惯：
 * 输出标准 Sitemap Index 指向 `@astrojs/sitemap` 生成的分片 `/sitemap-0.xml`。
 */
export const GET: APIRoute = () => {
  const siteBase = SITE_CONFIG.url.replace(/\/+$/, '');
  const nowIso = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${siteBase}/sitemap-0.xml</loc>
    <lastmod>${nowIso}</lastmod>
  </sitemap>
</sitemapindex>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
