import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canonicalUrls, sitemapFingerprint, waitForLiveRelease } from './lib/indexnow.mjs';
import { resolveBuildCommit } from './lib/release.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const commit = 'a'.repeat(40);
const key = 'public-verification-key';
const siteUrl = 'https://tutunetwork.blog';
const sitemap = '<urlset><url><loc>https://tutunetwork.blog/airports/</loc></url><url><loc>https://tutunetwork.blog/blog/guide/</loc><lastmod>2026-12-02</lastmod></url></urlset>';
const options = { siteUrl, key, expectedCommit: commit, expectedSitemap: sitemap };
const fakeFetch = (revision, xml = sitemap) => async (value) => {
  const pathname = new URL(value).pathname;
  assert.ok(['/' + key + '.txt', '/sitemap-0.xml', '/build-info.json'].includes(pathname));
  return new Response(pathname.endsWith('.txt') ? key : pathname.endsWith('.xml') ? xml : JSON.stringify({ commit: revision }));
};

test('only exact-origin canonical URLs are submitted, with the pillar first', () => {
  assert.deepEqual(canonicalUrls([siteUrl + '/blog/a/', siteUrl + '.evil.example/', siteUrl + '/airports/', siteUrl + '/airports/', 'invalid', siteUrl + '/search/?q=x', 'https://user:password@tutunetwork.blog/'], siteUrl), [siteUrl + '/airports/', siteUrl + '/blog/a/']);
});

test('production refuses an old revision or a stale sitemap', async () => {
  await assert.rejects(waitForLiveRelease(options, { fetch: fakeFetch('b'.repeat(40)), log() {} }), /revision/);
  await assert.rejects(waitForLiveRelease(options, { fetch: fakeFetch(commit, sitemap.replace('2026-12-02', '2026-11-01')), log() {} }), /sitemap/);
  await assert.rejects(waitForLiveRelease({ ...options, expectedCommit: 'main' }), /40-character/);
});

test('production waits until both the commit and sitemap match', async () => {
  let time = 0;
  const result = await waitForLiveRelease({ ...options, waitSeconds: 20 }, {
    now: () => time,
    sleep: async (ms) => { time += ms; },
    fetch: (value) => fakeFetch(time === 0 ? 'b'.repeat(40) : commit)(value),
    log() {},
  });
  assert.equal(result, sitemap);
  assert.equal(time, 10000);
});

test('even manual readiness checks reject a bad key and error pages', async () => {
  await assert.rejects(waitForLiveRelease({ siteUrl, key }, { fetch: async () => new Response('<html>Blocked</html>'), log() {} }), /verification failed/);
  await assert.rejects(waitForLiveRelease({ siteUrl, key }, { fetch: async () => new Response('', { status: 403 }), log() {} }), /HTTP 403/);
});

test('sitemap identity ignores formatting but includes content dates and URL membership', () => {
  assert.equal(sitemapFingerprint(sitemap), sitemapFingerprint(sitemap.replaceAll('><', '>\n<')));
  assert.notEqual(sitemapFingerprint(sitemap), sitemapFingerprint(sitemap.replace('2026-12-02', '2026-11-01')));
  assert.throws(() => sitemapFingerprint('<html>Not XML</html>'));
});

test('release marker uses the actual checkout rather than workflow_run default SHA', () => {
  assert.equal(resolveBuildCommit({ GITHUB_SHA: 'b'.repeat(40) }, () => commit), commit);
  assert.equal(resolveBuildCommit({ CF_PAGES_COMMIT_SHA: commit }, () => 'b'.repeat(40)), commit);
  assert.equal(resolveBuildCommit({}, () => { throw new Error('No Git metadata'); }), null);
});

test('CLI never posts explicit URLs for a stale production revision, then submits the matching release', async (t) => {
  let revision = 'b'.repeat(40);
  const submissions = [];
  let productionUrl;
  let productionSitemap;
  const server = http.createServer(async (request, response) => {
    const pathname = new URL(request.url, productionUrl).pathname;
    if (pathname === '/submit') {
      let body = '';
      for await (const chunk of request) body += chunk;
      submissions.push(JSON.parse(body));
      response.end('OK');
    } else if (pathname === '/build-info.json') response.end(JSON.stringify({ commit: revision }));
    else if (pathname === '/sitemap-0.xml') response.end(productionSitemap);
    else if (pathname === `/${key}.txt`) response.end(key);
    else { response.statusCode = 404; response.end(); }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  productionUrl = `http://127.0.0.1:${server.address().port}`;
  productionSitemap = `<urlset><url><loc>${productionUrl}/airports/</loc></url></urlset>`;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tutu-release-test-'));
  t.after(() => {
    server.closeAllConnections();
    server.close();
    assert.ok(path.resolve(root).startsWith(path.join(path.resolve(os.tmpdir()), 'tutu-release-test-')));
    fs.rmSync(root, { recursive: true });
  });
  fs.mkdirSync(path.join(root, 'src/config'), { recursive: true });
  fs.mkdirSync(path.join(root, 'public'));
  fs.writeFileSync(path.join(root, 'src/config/site.ts'), `url: '${productionUrl}', indexNowKey: '${key}'`);
  fs.writeFileSync(path.join(root, `public/${key}.txt`), key);
  fs.writeFileSync(path.join(root, 'expected.xml'), productionSitemap);
  const args = [fileURLToPath(new URL('./submit-indexnow.mjs', import.meta.url)), '--from-live', `--urls=${productionUrl}/airports/`, `--expected-commit=${commit}`, '--expected-sitemap=expected.xml', `--endpoint=${productionUrl}/submit`];
  const execute = () => promisify(execFile)(process.execPath, args, { cwd: root, env: { ...process.env, INDEXNOW_KEY: key }, timeout: 10000 });
  await assert.rejects(execute(), (error) => /revision/.test(error.stderr));
  assert.equal(submissions.length, 0);
  revision = commit;
  await execute();
  assert.equal(submissions.length, 1);
  assert.deepEqual(submissions[0].urlList, [`${productionUrl}/airports/`]);
});
