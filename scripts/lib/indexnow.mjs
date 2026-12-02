import { createHash } from 'node:crypto';

export function canonicalUrls(urls, siteUrl) {
  const origin = new URL(siteUrl).origin;
  const valid = new Set();
  for (const value of urls) {
    try {
      const url = new URL(value);
      if (url.origin !== origin || url.username || url.password || url.search || url.hash) continue;
      valid.add(url.href);
    } catch { /* Ignore malformed or off-site inputs. */ }
  }
  const rank = (value) => {
    const pathname = new URL(value).pathname;
    if (pathname === '/airports/') return 0;
    if (pathname === '/') return 1;
    if (pathname.startsWith('/airports/')) return 2;
    if (pathname.startsWith('/blog/')) return 4;
    return 3;
  };
  return [...valid].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function xmlText(value) {
  return value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}

export function sitemapEntries(xml) {
  if (!/<urlset\b/.test(xml) || !/<\/urlset>/.test(xml)) throw new Error('Expected a complete sitemap URL set');
  const entries = [...xml.matchAll(/<url>\s*([\s\S]*?)<\/url>/g)].map((match) => {
    const url = match[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!url) throw new Error('Sitemap entry is missing loc');
    return { url: xmlText(url.trim()), lastmod: match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? '' };
  });
  if (!entries.length) throw new Error('Sitemap has no URL entries');
  return entries;
}

export function sitemapFingerprint(xml) {
  const entries = sitemapEntries(xml).map(({ url, lastmod }) => `${url}\t${lastmod}`).sort();
  return createHash('sha256').update(entries.join('\n')).digest('hex');
}

/** Do not submit until the production host serves this exact revision and URL set. */
export async function waitForLiveRelease({ siteUrl, key, expectedCommit, expectedSitemap, waitSeconds = 0 }, dependencies = {}) {
  const fetchFn = dependencies.fetch ?? fetch;
  const sleep = dependencies.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const now = dependencies.now ?? Date.now;
  const log = dependencies.log ?? console.log;
  if (expectedCommit && !/^[a-f0-9]{40}$/i.test(expectedCommit)) throw new Error('Expected commit must be a full 40-character SHA');
  if (Boolean(expectedCommit) !== Boolean(expectedSitemap)) throw new Error('Expected commit and sitemap must be supplied together');
  const expectedFingerprint = expectedSitemap ? sitemapFingerprint(expectedSitemap) : null;
  const origin = new URL(siteUrl).origin;
  const deadline = now() + waitSeconds * 1000;
  const get = async (pathname) => {
    const url = new URL(pathname, origin);
    url.searchParams.set('release_check', `${expectedCommit ?? 'manual'}-${now()}`);
    const response = await fetchFn(url.href, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`${pathname}: HTTP ${response.status}`);
    return response.text();
  };
  let reason = 'not checked';
  while (true) {
    try {
      const [keyBody, xml, marker] = await Promise.all([
        get(`/${key}.txt`),
        get('/sitemap-0.xml'),
        expectedCommit ? get('/build-info.json') : Promise.resolve(null),
      ]);
      if (keyBody.trim() !== key) throw new Error('Live IndexNow key does not match');
      sitemapEntries(xml);
      if (expectedCommit && JSON.parse(marker).commit !== expectedCommit.toLowerCase()) throw new Error('Production revision is not the expected commit yet');
      if (expectedFingerprint && sitemapFingerprint(xml) !== expectedFingerprint) throw new Error('Production sitemap does not match the expected release yet');
      log('[IndexNow] Production key, revision and sitemap verification passed');
      return xml;
    } catch (error) { reason = error.message; }
    if (now() >= deadline) throw new Error(`Production verification failed: ${reason}. No URLs were submitted.`);
    log(`[IndexNow] Waiting for production: ${reason}`);
    await sleep(Math.min(10000, Math.max(0, deadline - now())));
  }
}
