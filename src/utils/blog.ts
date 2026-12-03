import { getCollection, type CollectionEntry } from 'astro:content';
import { getCategoryMeta, getSeriesMeta, type CategoryMeta, type SeriesMeta } from '@/config/taxonomy';

export type BlogPost = CollectionEntry<'blog'>;

export interface CategorySummary {
  meta: CategoryMeta;
  count: number;
  posts: BlogPost[];
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
  posts: BlogPost[];
}

export interface SeriesSummary {
  meta: SeriesMeta;
  count: number;
  posts: BlogPost[];
}

export interface ArchiveYearGroup {
  year: number;
  count: number;
  months: {
    month: number;
    posts: BlogPost[];
  }[];
}

export function normalizeSlug(value: string): string {
  return encodeURIComponent(value.trim().toLowerCase().replace(/\s+/g, '-'));
}

export function toTagPathSlug(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

export function getPostUrl(post: BlogPost): string {
  return `/blog/${post.id}/`;
}

export interface ReadingStats {
  wordCount: number;
  minutes: number;
  text: string;
}

/**
 * 统计中英文混合文章的字数与预计阅读时长（兼容 Markdown 与 MDX 正文）
 */
export function estimateReadingStats(rawBody?: string): ReadingStats {
  if (!rawBody) {
    return { wordCount: 0, minutes: 1, text: '1 分钟' };
  }

  const clean = rawBody
    .replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*`~_\-|[\]()]/g, ' ');

  const cjkMatches = clean.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) ?? [];
  const withoutCjk = clean.replace(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g, ' ').trim();
  const latinWords = withoutCjk ? withoutCjk.split(/\s+/).filter(Boolean) : [];

  const wordCount = cjkMatches.length + latinWords.length;
  const minutes = Math.max(1, Math.ceil(cjkMatches.length / 350 + latinWords.length / 220));

  return {
    wordCount,
    minutes,
    text: `${minutes} 分钟`,
  };
}

/**
 * 获取全部已发布文章（生产构建自动过滤 draft: true，按发布时间倒序）
 */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  return posts.sort((a, b) => {
    const timeDiff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });
}

export function getFeaturedPosts(posts: BlogPost[], limit = 3): BlogPost[] {
  const featured = posts.filter((post) => post.data.featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  const rest = posts.filter((post) => !post.data.featured);
  return [...featured, ...rest].slice(0, limit);
}

export function getAllCategories(posts: BlogPost[]): CategorySummary[] {
  const map = new Map<string, CategorySummary>();

  for (const post of posts) {
    const meta = getCategoryMeta(post.data.category);
    const existing = map.get(meta.slug);
    if (existing) {
      existing.count += 1;
      existing.posts.push(post);
    } else {
      map.set(meta.slug, {
        meta,
        count: 1,
        posts: [post],
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function getAllTags(posts: BlogPost[]): TagSummary[] {
  const map = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const rawTag of post.data.tags) {
      const slug = toTagPathSlug(rawTag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
        existing.posts.push(post);
      } else {
        map.set(slug, {
          name: rawTag,
          slug,
          count: 1,
          posts: [post],
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

export function getAllSeries(posts: BlogPost[]): SeriesSummary[] {
  const map = new Map<string, SeriesSummary>();

  for (const post of posts) {
    if (!post.data.series) continue;
    const meta = getSeriesMeta(post.data.series);
    const existing = map.get(meta.slug);
    if (existing) {
      existing.count += 1;
      existing.posts.push(post);
    } else {
      map.set(meta.slug, {
        meta,
        count: 1,
        posts: [post],
      });
    }
  }

  for (const group of map.values()) {
    group.posts.sort((a, b) => {
      const orderA = a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.data.pubDate.valueOf() - b.data.pubDate.valueOf();
    });
  }

  return Array.from(map.values()).sort(
    (a, b) => (a.meta.order ?? 99) - (b.meta.order ?? 99) || b.count - a.count,
  );
}

export function getAdjacentPosts(posts: BlogPost[], currentId: string): {
  prev: BlogPost | null;
  next: BlogPost | null;
} {
  const idx = posts.findIndex((p) => p.id === currentId);
  if (idx === -1) return { prev: null, next: null };
  return {
    // posts are newest-first: next is newer (idx - 1), prev is older (idx + 1)
    next: idx > 0 ? posts[idx - 1] : null,
    prev: idx < posts.length - 1 ? posts[idx + 1] : null,
  };
}

export function getRelatedPosts(posts: BlogPost[], target: BlogPost, limit = 3): BlogPost[] {
  const targetTags = new Set(target.data.tags.map((t) => t.toLowerCase()));
  const targetCat = getCategoryMeta(target.data.category).slug;

  return posts
    .filter((p) => p.id !== target.id)
    .map((p) => {
      let score = 0;
      if (getCategoryMeta(p.data.category).slug === targetCat) score += 3;
      if (target.data.series && p.data.series === target.data.series) score += 4;
      for (const tag of p.data.tags) {
        if (targetTags.has(tag.toLowerCase())) score += 2;
      }
      return { post: p, score };
    })
    .sort((a, b) => b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf())
    .slice(0, limit)
    .map((item) => item.post);
}

export function groupPostsByYear(posts: BlogPost[]): ArchiveYearGroup[] {
  const yearMap = new Map<number, Map<number, BlogPost[]>>();

  for (const post of posts) {
    const d = post.data.pubDate;
    const year = d.getFullYear();
    const month = d.getMonth() + 1;

    if (!yearMap.has(year)) {
      yearMap.set(year, new Map());
    }
    const monthMap = yearMap.get(year)!;
    if (!monthMap.has(month)) {
      monthMap.set(month, []);
    }
    monthMap.get(month)!.push(post);
  }

  return Array.from(yearMap.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, monthMap]) => {
      const months = Array.from(monthMap.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([month, monthPosts]) => ({
          month,
          posts: monthPosts,
        }));
      const count = months.reduce((acc, item) => acc + item.posts.length, 0);
      return { year, count, months };
    });
}
