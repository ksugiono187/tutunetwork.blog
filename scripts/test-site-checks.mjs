import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { hasSourceContextLink, inspectHtml, checkBuiltSite } from './lib/site-checks.mjs';
import { verifiedBlogMetadata, withVerifiedLastmod } from './lib/content.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tutu-site-test-'));
  t.after(() => {
    assert.ok(path.resolve(root).startsWith(path.join(path.resolve(os.tmpdir()), 'tutu-site-test-')));
    fs.rmSync(root, { recursive: true });
  });
  return root;
}

test('source check rejects code samples, frontmatter and isolated links', () => {
  for (const raw of [
    '---\ndescription: "查看 [机场推荐](/airports/) 对比线路"\n---\n正文',
    '```md\n可查看 [机场推荐](/airports/) 对比当前线路。\n```',
    '~~~html\n<p>可查看 <a href="/airports/">机场推荐</a> 对比线路。</p>\n~~~',
    '[机场推荐](/airports/)',
    '<!-- 可查看 [机场推荐](/airports/) 对比线路。 -->',
    '可查看 [机场推荐](/airports/yinxingren/) 对比线路。',
  ]) assert.equal(hasSourceContextLink(raw), false, raw);
  assert.equal(hasSourceContextLink('完成排查后，可结合 [精选机场推荐](/airports/) 比较适合的线路。'), true);
});

test('HTML check requires visible contextual prose in main', () => {
  const prose = '<p>完成排查后，可结合 <a href="/airports/">机场推荐</a> 比较适合的线路。</p>';
  assert.equal(inspectHtml(`<main>${prose}</main>`).contextLink, true);
  for (const html of [prose, `<main><nav>${prose}</nav></main>`, `<main><div hidden>${prose}</div></main>`, `<main><pre>${prose}</pre></main>`, '<main><p><a href="/airports/">机场推荐</a></p></main>']) {
    assert.equal(inspectHtml(html).contextLink, false, html);
  }
});

test('built-site check detects missing anchors, files and metadata', (t) => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'index.html'), '<main><a href="/missing/">坏链接</a><a href="#absent">坏锚点</a><img src="/missing.png"></main>');
  const result = checkBuiltSite(root);
  assert.ok(result.errors.some((error) => error.includes('锚点不存在')));
  assert.ok(result.errors.some((error) => error.includes('/missing/')));
  assert.ok(result.errors.some((error) => error.includes('/missing.png')));
  assert.ok(result.errors.some((error) => error.includes('H1')));
  assert.ok(result.errors.some((error) => error.includes('description')));
});

test('built-site check rejects mismatched canonicals, duplicate IDs and noindex sitemap entries', (t) => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'index.html'), `
    <title>首页</title><meta name="description" content="站点首页">
    <link rel="canonical" href="https://www.tutunetwork.blog/">
    <meta property="og:url" content="https://tutunetwork.blog/">
    <meta name="robots" content="noindex, follow">
    <main><h1 id="content">首页</h1><p id="content">可在<a href="/airports/">机场推荐</a>查看各品牌测速。</p></main>
  `);
  fs.writeFileSync(path.join(root, 'sitemap-0.xml'), '<urlset><url><loc>https://tutunetwork.blog/</loc></url></urlset>');
  const { errors } = checkBuiltSite(root);
  assert.ok(errors.some((error) => error.includes('canonical')));
  assert.ok(errors.some((error) => error.includes('重复 HTML ID content')));
  assert.ok(errors.some((error) => error.includes('Sitemap 含无对应可索引 HTML')));
});

test('sitemap reads frontmatter dates, never dates from code examples or build time', (t) => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'guide.md'), '---\npubDate: 2026-11-01\nupdatedDate: 2026-12-02\n---\n```\nupdatedDate: 2099-01-01\n```');
  const metadata = verifiedBlogMetadata(root);
  assert.equal(withVerifiedLastmod({ url: 'https://tutunetwork.blog/blog/guide/', lastmod: '2099-01-01' }, metadata).lastmod, '2026-12-02T00:00:00.000Z');
  for (const url of ['https://tutunetwork.blog/', 'https://tutunetwork.blog/airports/', 'https://tutunetwork.blog/blog/page/2/', 'https://tutunetwork.blog/blog/missing/']) {
    assert.equal('lastmod' in withVerifiedLastmod({ url, lastmod: '2099-01-01' }, metadata), false);
  }
});

test('impossible calendar dates cannot silently roll forward in the sitemap', (t) => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'guide.md'), '---\npubDate: 2026-02-31\n---\n正文');
  assert.throws(() => verifiedBlogMetadata(root), /invalid recorded content date/);
});
