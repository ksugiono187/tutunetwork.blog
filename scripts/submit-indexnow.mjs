import fs from 'node:fs';
import path from 'node:path';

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
    urls: [],
    endpoint: DEFAULT_ENDPOINT,
  };

  for (const token of argv) {
    if (token.startsWith('--wait-seconds=')) {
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

function extractLocs(xml) {
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
}

/**
 * 保持核心基石页 `/airports/` 排在提交批次首位，其次为首页与品牌专页。
 */
function prioritizeUrls(urls, siteUrl) {
  const unique = Array.from(new Set(urls));
  const rank = (u) => {
    const p = new URL(u).pathname;
    if (p === '/airports/') return 0;
    if (p === '/') return 1;
    if (p === '/airports/yinxingren/' || p === '/airports/compare/') return 2;
    if (p.startsWith('/airports/')) return 3;
    if (['/reviews/', '/faq/', '/projects/', '/tutorials/', '/apple-id/'].includes(p)) return 4;
    if (p === '/blog/' || p === '/series/') return 5;
    if (p.startsWith('/blog/') && !p.startsWith('/blog/page/')) return 6;
    return 7;
  };
  return unique
    .filter((u) => {
      try {
        return u.startsWith(siteUrl);
      } catch {
        return false;
      }
    })
    .sort((a, b) => rank(a) - rank(b));
}

async function waitForLiveKeyAndSitemap(keyLocation, key, sitemapUrl, waitSeconds) {
  const deadline = Date.now() + waitSeconds * 1000;
  let attempt = 0;

  while (true) {
    attempt += 1;
    try {
      const keyRes = await fetch(keyLocation, { cache: 'no-store' });
      const keyBody = keyRes.ok ? (await keyRes.text()).trim() : '';
      const smRes = await fetch(sitemapUrl, { cache: 'no-store' });
      const smBody = smRes.ok ? await smRes.text() : '';

      if (keyRes.ok && keyBody === key && smRes.ok && smBody.includes('<urlset')) {
        console.log(`[IndexNow] Live verification succeeded on attempt ${attempt}: ${keyLocation}`);
        return smBody;
      }
      console.log(
        `[IndexNow] Attempt ${attempt}: keyStatus=${keyRes.status}, keyMatch=${keyBody === key}, sitemapStatus=${smRes.status}`,
      );
    } catch (err) {
      console.log(`[IndexNow] Attempt ${attempt} network error: ${String(err)}`);
    }

    if (Date.now() >= deadline) {
      throw new Error(`Timed out waiting for live verification at ${keyLocation} and ${sitemapUrl}`);
    }
    await new Promise((r) => setTimeout(r, 10000));
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { siteUrl, host, key } = readSiteConfig();
  const keyLocation = `${siteUrl}/${key}.txt`;
  const keyFilePath = verifyLocalKeyFile(key);

  console.log(`[IndexNow] Host: ${host}`);
  console.log(`[IndexNow] Key location: ${keyLocation}`);
  console.log(`[IndexNow] Local key file verified: ${path.relative(process.cwd(), keyFilePath)}`);

  let urls = args.urls;
  if (urls.length === 0) {
    let xml = '';
    if (args.fromDist) {
      const distSm = path.resolve('dist/sitemap-0.xml');
      if (!fs.existsSync(distSm)) {
        throw new Error('dist/sitemap-0.xml not found. Run `pnpm build` first or pass --from-live.');
      }
      xml = fs.readFileSync(distSm, 'utf8');
    } else if (args.dryRun && fs.existsSync(path.resolve('dist/sitemap-0.xml'))) {
      xml = fs.readFileSync(path.resolve('dist/sitemap-0.xml'), 'utf8');
    } else {
      xml = await waitForLiveKeyAndSitemap(keyLocation, key, `${siteUrl}/sitemap-0.xml`, args.waitSeconds);
    }
    urls = extractLocs(xml);
  }

  const orderedUrls = prioritizeUrls(urls, siteUrl);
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
