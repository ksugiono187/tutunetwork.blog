import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/blog',
  }),
  schema: z.object({
    title: z.string().min(1, '文章标题不能为空'),
    description: z.string().min(1, '文章摘要不能为空'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    reviewEvidence: z.literal('historical-unverified').optional(),
    category: z.string().default('engineering'),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    seriesOrder: z.number().int().positive().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    keyTakeaways: z.array(z.string()).optional(),
    toc: z.boolean().default(true),
  }),
});

export const collections = { blog };
