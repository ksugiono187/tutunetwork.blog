import fs from 'node:fs';
import path from 'node:path';

export function walkFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(file) : [file];
  });
}

export function frontmatter(raw) {
  return raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? '';
}

export function verifiedBlogMetadata(directory = path.resolve('src/content/blog')) {
  const metadata = new Map();
  for (const file of walkFiles(directory).filter((file) => /\.mdx?$/.test(file))) {
    const header = frontmatter(fs.readFileSync(file, 'utf8'));
    const dateField = (key) => header.match(new RegExp(`^${key}:\\s*['\"]?([^\\r\\n'\"]+)`, 'm'))?.[1]?.trim();
    const rawDate = dateField('updatedDate') ?? dateField('pubDate');
    const date = rawDate ? new Date(rawDate) : null;
    const calendar = rawDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (rawDate && (!date || !Number.isFinite(date.valueOf()) || !calendar ||
      new Date(Date.UTC(Number(calendar[1]), Number(calendar[2]) - 1, Number(calendar[3]))).toISOString().slice(0, 10) !== calendar[0])) {
      throw new Error(`${file}: invalid recorded content date ${rawDate}`);
    }
    const lastmod = date && Number.isFinite(date.valueOf()) ? date.toISOString() : undefined;
    const slug = path.relative(directory, file).replaceAll(path.sep, '/').replace(/\.mdx?$/, '');
    metadata.set(slug, { lastmod, featured: /^featured:\s*true\s*$/m.test(header) });
  }
  return metadata;
}

/** Never substitute a build timestamp for an unknown content modification date. */
export function withVerifiedLastmod(item, metadata) {
  const { lastmod: _unverifiedDate, ...result } = item;
  const slug = new URL(item.url).pathname.match(/^\/blog\/(.+)\/$/)?.[1];
  const date = slug ? metadata.get(slug)?.lastmod : undefined;
  return date ? { ...result, lastmod: date } : result;
}
