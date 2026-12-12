import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { walkFiles } from './content.mjs';

function withoutExamples(raw) {
  let fence = null;
  return raw.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .split(/\r?\n/).filter((line) => {
      const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (match) {
        if (!fence) fence = match[1];
        else if (match[1][0] === fence[0] && match[1].length >= fence.length) fence = null;
        return false;
      }
      return !fence;
    }).join('\n').replace(/`[^`\n]*`/g, '');
}

export function hasSourceContextLink(raw) {
  return withoutExamples(raw).split(/\n\s*\n/).some((paragraph) => {
    if (/^\s*#{1,6}\s/.test(paragraph)) return false;
    const links = [...paragraph.matchAll(/\[([^\]]*机场推荐[^\]]*)\]\(\/airports\/\)|<a\b[^>]*href=["']\/airports\/["'][^>]*>([\s\S]*?)<\/a>/g)];
    return links.some((match) => {
      if (!/机场推荐/.test(match[1] ?? match[2])) return false;
      const surrounding = paragraph.replace(match[0], '').replace(/<[^>]*>|\[[^\]]*\]\([^)]*\)/g, '').replace(/[^\p{L}\p{N}]/gu, '');
      return surrounding.length >= 4;
    });
  });
}

export function checkArticleSources(directory) {
  const files = walkFiles(directory).filter((file) => /\.mdx?$/.test(file));
  const errors = files.filter((file) => !hasSourceContextLink(fs.readFileSync(file, 'utf8')))
    .map((file) => `${file}: 正文缺少自然嵌入的 /airports/ 文字链接（代码示例和孤立链接不计入）`);
  return { count: files.length, errors };
}

const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
const textOf = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(textOf).join('');

export function inspectHtml(html) {
  const page = { ids: new Set(), duplicateIds: new Set(), links: [], assets: [], title: '', description: '', canonicals: [], ogUrls: [], noindex: false, h1: 0, contextLink: false };
  function visit(node, ancestors = []) {
    const id = attr(node, 'id');
    if (id) {
      if (page.ids.has(id)) page.duplicateIds.add(id);
      page.ids.add(id);
    }
    if (node.tagName === 'h1') page.h1++;
    if (node.tagName === 'title') page.title = textOf(node).trim();
    if (node.tagName === 'meta' && attr(node, 'name') === 'description') page.description = attr(node, 'content') ?? '';
    if (node.tagName === 'link' && attr(node, 'rel') === 'canonical') page.canonicals.push(attr(node, 'href'));
    if (node.tagName === 'meta' && attr(node, 'property') === 'og:url') page.ogUrls.push(attr(node, 'content'));
    if (node.tagName === 'meta' && attr(node, 'name') === 'robots') page.noindex ||= /(?:^|[\s,])noindex(?:$|[\s,])/i.test(attr(node, 'content') ?? '');
    if (node.tagName === 'a' && attr(node, 'href') !== undefined) {
      const href = attr(node, 'href');
      page.links.push(href);
      const paragraph = [...ancestors].reverse().find((ancestor) => ['p', 'li'].includes(ancestor.tagName));
      const excluded = [...ancestors, node].some((ancestor) =>
        ['nav', 'footer', 'aside', 'template', 'pre', 'code', 'button'].includes(ancestor.tagName) ||
        attr(ancestor, 'hidden') !== undefined || attr(ancestor, 'aria-hidden') === 'true' ||
        /(?:^|\s)(?:hidden|sr-only)(?:\s|$)/.test(attr(ancestor, 'class') ?? ''));
      if (href === '/airports/' && /机场推荐/.test(textOf(node)) && paragraph && !excluded && ancestors.some((ancestor) => ancestor.tagName === 'main')) {
        const surrounding = textOf(paragraph).replace(textOf(node), '').replace(/[^\p{L}\p{N}]/gu, '');
        if (surrounding.length >= 4) page.contextLink = true;
      }
    }
    if (node.tagName === 'img' && attr(node, 'src')) page.assets.push(attr(node, 'src'));
    if (node.tagName !== 'template') for (const child of node.childNodes ?? []) visit(child, [...ancestors, node]);
  }
  visit(parse(html));
  return page;
}

export function checkBuiltSite(directory, siteUrl = 'https://tutunetwork.blog') {
  const root = path.resolve(directory);
  const origin = new URL(siteUrl).origin;
  const pages = new Map();
  for (const file of walkFiles(root).filter((file) => file.endsWith('.html'))) {
    const route = `/${path.relative(root, file).split(path.sep).join('/')}`.replace(/index\.html$/, '');
    pages.set(route, inspectHtml(fs.readFileSync(file, 'utf8')));
  }
  const errors = [];
  if (pages.size === 0) errors.push('没有可检查的 HTML 页面，请先构建');
  const sitemapFile = path.join(root, 'sitemap-0.xml');
  const sitemapUrls = fs.existsSync(sitemapFile)
    ? [...fs.readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replaceAll('&amp;', '&'))
    : [];
  const sitemap = new Set(sitemapUrls);
  if (!sitemap.size) errors.push('缺少有效的 sitemap-0.xml');
  if (sitemap.size !== sitemapUrls.length) errors.push('sitemap-0.xml 含重复网址');
  const indexableUrls = new Set();
  const titles = new Map();
  for (const [route, page] of pages) {
    const url = new URL(route, origin);
    const matchesRoute = (value) => {
      if (!value) return false;
      try {
        const declared = new URL(value);
        return declared.origin === url.origin && decodeURIComponent(declared.pathname) === route && !declared.search && !declared.hash;
      } catch { return false; }
    };
    if (route === '/404.html') {
      if (!page.noindex || page.canonicals.length || page.ogUrls.length) errors.push(`${route}: 错误页应禁止索引且不声明规范地址`);
    } else {
      if (page.canonicals.length !== 1 || !matchesRoute(page.canonicals[0])) errors.push(`${route}: canonical 与实际地址不一致`);
      if (page.ogUrls.length !== 1 || !matchesRoute(page.ogUrls[0])) errors.push(`${route}: og:url 与实际地址不一致`);
    }
    if (page.duplicateIds.size) errors.push(`${route}: 重复 HTML ID ${[...page.duplicateIds].join(', ')}`);
    if (!page.noindex) {
      indexableUrls.add(url.href);
      if (!sitemap.has(url.href)) errors.push(`${route}: 可索引页面缺少 Sitemap 条目`);
    }
    if (!page.contextLink) errors.push(`${route}: main 正文缺少上下文机场推荐链接`);
    if (page.h1 !== 1) errors.push(`${route}: H1 数量为 ${page.h1}`);
    if (!page.description) errors.push(`${route}: 缺少 description`);
    if (!page.title) errors.push(`${route}: 缺少 title`);
    else if (titles.has(page.title)) errors.push(`${route}: 与 ${titles.get(page.title)} 标题重复`);
    else titles.set(page.title, route);
    for (const href of [...page.links, ...page.assets]) {
      let url;
      try { url = new URL(href, `${origin}${route}`); } catch { errors.push(`${route}: 无效链接 ${href}`); continue; }
      if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) continue;
      let target, fragment;
      try { target = decodeURIComponent(url.pathname); fragment = decodeURIComponent(url.hash.slice(1)); }
      catch { errors.push(`${route}: 链接编码错误 ${href}`); continue; }
      if (pages.has(target)) {
        if (fragment && !pages.get(target).ids.has(fragment)) errors.push(`${route}: 锚点不存在 ${href}`);
      } else {
        const file = path.resolve(root, `.${target}`);
        if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || !fs.statSync(file).isFile()) errors.push(`${route}: 站内目标不存在 ${href}`);
      }
    }
  }
  for (const url of sitemap) {
    if (!indexableUrls.has(url)) errors.push(`${url}: Sitemap 含无对应可索引 HTML 的地址`);
  }
  return { count: pages.size, errors: [...new Set(errors)] };
}
