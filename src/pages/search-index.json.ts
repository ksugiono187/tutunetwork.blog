import type { APIRoute } from 'astro';
import { render } from 'astro:content';
import { getCategoryMeta, getSeriesMeta } from '@/config/taxonomy';
import { formatDate } from '@/utils/date';
import { estimateReadingStats, getPostUrl, getPublishedPosts } from '@/utils/blog';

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

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
