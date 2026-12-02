import { checkBuiltSite } from './lib/site-checks.mjs';

const result = checkBuiltSite('dist');
if (result.errors.length) {
  console.error(result.errors.join('\n'));
  process.exitCode = 1;
} else console.log(`[Site] ${result.count} 个页面：正文核心内链、站内链接、图片、锚点与页面元数据检查通过`);
