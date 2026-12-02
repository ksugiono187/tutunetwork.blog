import fs from 'node:fs';
import path from 'node:path';
import { canonicalUrls, sitemapEntries, waitForLiveRelease } from './lib/indexnow.mjs';

const DEFAULT_ENDPOINT = 'https://api.indexnow.org/indexnow';
const BING_ENDPOINT = 'https://www.bing.com/indexnow';
const MAX_URLS_PER_BATCH = 10000;

function parseArgs(argv) {
  const args = {
    dryRun: argv.includes('--dry-run'),
    fromDist: argv.includes('--from-dist'),
    fromLive: argv.includes('--from-live') || !argv.includes('--from-dist'),
    bingOnly: argv.includes('--bing-only'),
    waitSeconds: 0,
    expectedCommit: '',
    expectedSitemapPath: '',
    urls: [],
    endpoint: DEFAULT_ENDPOINT,
  };

  for (const token of argv) {
    if (token.startsWith('--expected-commit=')) {
      args.expectedCommit = token.slice('--expected-commit='.length);
    } else if (token.startsWith('--expected-sitemap=')) {
      args.expectedSitemapPath = token.slice('--expected-sitemap='.length);
    } else if (token.startsWith('--wait-seconds=')) {
      const n = Number(token.split('=')[1]);
      if (Number.isFinite(n) && n >= 0) args.waitSeconds = n;
    } else if (token.startsWith('--urls=')) {
      args.urls = token
        .slice('--urls='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (token.startsWith('--endpoint=')) {
      args.endpoint = token.slice('--endpoint='.length).trim();
    }
  }

  if (args.bingOnly) {
    args.endpoint = BING_ENDPOINT;
  }

  return args;
}

function readSiteConfig() {
  const siteTs = fs.readFileSync(path.resolve('src/config/site.ts'), 'utf8');
  const urlMatch = siteTs.match(/url:\s*['"]([^'"]+)['"]/);
  const keyMatch = siteTs.match(/indexNowKey:\s*['"]([a-zA-Z0-9-]{8,128})['"]/);
  const siteUrl = (urlMatch?.[1] ?? 'https://tutunetwork.blog').replace(/\/+$/, '');
  const key = (process.env.INDEXNOW_KEY || keyMatch?.[1] || '').trim();
  if (!key) {
    throw new Error('Missing IndexNow key in INDEXNOW_KEY env or src/config/site.ts');
  }
  return { siteUrl, host: new URL(siteUrl).hostname, key };
}

function verifyLocalKeyFile(key) {
  const keyFilePath = path.resolve('public', `${key}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Missing verification file at public/${key}.txt`);
  }
  const fileKey = fs.readFileSync(keyFilePath, 'utf8').trim();
  if (fileKey !== key) {
    throw new Error(`Key mismatch: public/${key}.txt contains "${fileKey}", expected "${key}"`);
  }
  return keyFilePath;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { siteUrl, host, key } = readSiteConfig();
  const keyLocation = `${siteUrl}/${key}.txt`;
  const keyFilePath = verifyLocalKeyFile(key);

  console.log(`[IndexNow] Host: ${host}`);
  console.log(`[IndexNow] Key location: ${keyLocation}`);
  console.log(`[IndexNow] Local key file verified: ${path.relative(process.cwd(), keyFilePath)}`);

  if ((args.expectedCommit || args.expectedSitemapPath) && (args.fromDist || args.dryRun)) {
    throw new Error('Release verification requires a live, non-dry submission.');
  }
  const expectedSitemap = args.expectedSitemapPath ? fs.readFileSync(path.resolve(args.expectedSitemapPath), 'utf8') : undefined;
  let xml = '';
  if (args.fromDist || args.dryRun) {
    const distSm = path.resolve('dist/sitemap-0.xml');
    if (args.urls.length === 0) {
      if (!fs.existsSync(distSm)) throw new Error('Build dist/sitemap-0.xml before a local or dry submission.');
      xml = fs.readFileSync(distSm, 'utf8');
    }
  } else {
    // Always verify live readiness, including manually supplied URL lists.
    xml = await waitForLiveRelease({ siteUrl, key, expectedCommit: args.expectedCommit || undefined, expectedSitemap, waitSeconds: args.waitSeconds });
  }
  const urls = args.urls.length ? args.urls : sitemapEntries(xml).map((item) => item.url);
  const orderedUrls = canonicalUrls(urls, siteUrl);
  if (orderedUrls.length === 0) {
    throw new Error('No valid URLs resolved to submit to IndexNow.');
  }

  console.log(`[IndexNow] Resolved ${orderedUrls.length} canonical URL(s); top priority URL: ${orderedUrls[0]}`);

  for (let i = 0; i < orderedUrls.length; i += MAX_URLS_PER_BATCH) {
    const batch = orderedUrls.slice(i, i + MAX_URLS_PER_BATCH);
    const payload = {
      host,
      key,
      keyLocation,
      urlList: batch,
    };

    if (args.dryRun) {
      console.log('[IndexNow] DRY RUN — payload preview (first 5 urls):');
      console.log(
        JSON.stringify(
          {
            ...payload,
            totalUrlsInBatch: batch.length,
            urlList: batch.slice(0, 5),
          },
          null,
          2,
        ),
      );
      continue;
    }

    const res = await fetch(args.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    const respText = await res.text();
    // IndexNow accepts both 200 OK and 202 Accepted (key validation pending)
    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow submission failed (${res.status}): ${respText}`);
    }
    console.log(`[IndexNow] Submitted ${batch.length} URL(s) to ${args.endpoint} -> HTTP ${res.status} OK`);
  }
}

main().catch((err) => {
  console.error('[IndexNow] Error:', err.message ?? err);
  process.exit(1);
});
