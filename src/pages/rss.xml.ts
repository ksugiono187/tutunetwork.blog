import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_CONFIG } from '@/config/site';
import { getCategoryMeta } from '@/config/taxonomy';
import { getPostUrl, getPublishedPosts } from '@/utils/blog';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    site: context.site ?? SITE_CONFIG.url,
    customData: `<language>${SITE_CONFIG.language}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: getPostUrl(post),
      categories: [getCategoryMeta(post.data.category).name, ...post.data.tags],
    })),
  });
}
