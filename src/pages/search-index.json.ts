import type { APIRoute } from 'astro';
import { render } from 'astro:content';
import { getCategoryMeta, getSeriesMeta } from '@/config/taxonomy';
import { formatDate } from '@/utils/date';
import { estimateReadingStats, getPostUrl, getPublishedPosts } from '@/utils/blog';
import { FEATURED_AIRPORT_BRANDS } from '@/config/airports';
import type { SearchItem } from '@/utils/search';

const sections = [
  { url: '/airports/', title: '机场推荐排行榜', description: '比较线路类型、套餐流量、价格与晚高峰测速。', tags: ['机场推荐', '品牌榜单'] },
  { url: '/airports/compare/', title: '机场线路对比', description: '按线路机制、地区、预算和使用场景筛选方案。', tags: ['IEPL', 'IPLC', 'BGP'] },
  { url: '/reviews/', title: '机场测评', description: '查找网络测评和测速结果解读。', tags: ['晚高峰', '延迟'] },
  { url: '/tutorials/', title: '科学上网教程', description: '查找客户端安装、订阅导入和常用设置指南。', tags: ['客户端', '订阅'] },
  { url: '/tools/', title: '网络工具箱', description: '检查网络速度、IP、DNS 和 IPv6。', tags: ['测速', '网络诊断'] },
  { url: '/projects/', title: '实用工具实验室', description: '查看流量成本计算与网络诊断工具。', tags: ['比价', '流量'] },
  { url: '/faq/', title: '常见问题', description: '查找套餐、优惠码、订阅和客户端排错说明。', tags: ['FAQ', '优惠码'] },
];

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  const index = await Promise.all(
    posts.map(async (post) => {
      const { headings } = await render(post);
      const category = getCategoryMeta(post.data.category);
      const series = post.data.series ? getSeriesMeta(post.data.series) : null;
      const stats = estimateReadingStats(post.body);

      return {
        id: post.id,
        url: getPostUrl(post),
        title: post.data.title,
        description: post.data.description,
        categorySlug: category.slug,
        categoryName: category.name,
        tags: post.data.tags,
        seriesSlug: series?.slug,
        seriesTitle: series?.title,
        pubDate: formatDate(post.data.pubDate),
        readingTimeText: stats.text,
        headings: headings.filter((h) => h.depth <= 3).map((h) => h.text),
      };
    }),
  );

  const sitePages: SearchItem[] = sections.map((section) => ({
    ...section, categoryName: '站点栏目', headings: [],
  }));
  const brands: SearchItem[] = FEATURED_AIRPORT_BRANDS.map((brand) => ({
    url: `/airports/${brand.slug}/`,
    title: brand.name,
    description: brand.cardSummary ?? brand.description,
    categoryName: '机场品牌',
    tags: [brand.slug, '机场', ...(brand.couponCode ? [brand.couponCode, '优惠码'] : [])],
    headings: [brand.tagline, ...(brand.plans?.length ? ['套餐 流量 价格'] : []),
      ...(brand.speedBenchmark ? ['晚高峰 节点 测速'] : [])],
  }));

  return new Response(JSON.stringify([...index, ...sitePages, ...brands]), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
