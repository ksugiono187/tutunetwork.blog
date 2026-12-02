import { checkArticleSources } from './lib/site-checks.mjs';

const result = checkArticleSources('src/content/blog');
if (result.errors.length) {
  console.error(result.errors.join('\n'));
  process.exitCode = 1;
} else console.log(`[Content] ${result.count} 篇文章正文核心内链检查通过`);
