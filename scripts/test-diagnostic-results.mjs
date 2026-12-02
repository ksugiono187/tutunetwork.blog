import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProbeCache, ipGuides, speedGuides, speedQualityNotes } from '../src/utils/diagnosticResults.ts';

test('single-item retries contact only their selected group and preserve other outcomes and times', async () => {
  const cache = createProbeCache(); let dnsCalls = 0, registrationCalls = 0;
  const dns = () => { dnsCalls++; return Promise.reject(new Error('timeout')); };
  const registration = () => { registrationCalls++; return Promise.resolve('original registration'); };
  await Promise.allSettled([cache.run('dns', 'dns', undefined, dns), cache.run('rir', 'registration', undefined, registration)]);
  const originalTime = cache.checkedAt('registration');
  const results = await Promise.allSettled([
    cache.run('dns', 'dns', 'dns', () => { dnsCalls++; return Promise.resolve('retried DNS'); }),
    cache.run('rir', 'registration', 'dns', registration),
  ]);
  assert.equal(dnsCalls, 2); assert.equal(registrationCalls, 1);
  assert.equal(results[0].value, 'retried DNS'); assert.equal(results[1].value, 'original registration');
  assert.equal(cache.checkedAt('registration'), originalTime);
  cache.clear(); await assert.rejects(cache.run('rir', 'registration', 'dns', registration));
  assert.equal(registrationCalls, 1);
});

test('cached failures stay unknown during unrelated retries and cancelled work is not reported as success', async () => {
  const cache = createProbeCache(); let requests = 0;
  await assert.rejects(cache.run('rir', 'registration', undefined, async () => { requests++; throw new Error('unavailable'); }));
  await assert.rejects(cache.run('rir', 'registration', 'dns', async () => { requests++; return 'wrong'; }));
  await assert.rejects(cache.run('dns', 'dns', 'dns', async () => { throw new DOMException('Aborted', 'AbortError'); }));
  assert.equal(requests, 1);
});

const evidence = (id, state, complete) => ({ id, state, complete, label: id, source: 'probe', detail: 'observed detail' });
test('guides map unknown or partial evidence to relevant tutorials without diagnosing a leak', () => {
  const guides = ipGuides([evidence('dns', 'unknown'), evidence('ipv6', 'unknown'), evidence('dnsbl', 'attention', false)]);
  assert.equal(guides.length, 3);
  assert.ok(guides.some((g) => g.href.includes('dns-leak-prevention')));
  assert.ok(guides.some((g) => g.href.includes('ipv6-webrtc')));
  assert.equal(ipGuides([evidence('dns', 'observed')]).length, 1);
  assert.ok(guides.every((g) => g.href.startsWith('/blog/') && g.href.endsWith('/')));
});

const speed = () => ({ durationMs: 10000, qualityNotes: [], phases: { download: { durationMs: 4500, payloadBytes: 1000, reservedBytes: 2000, stopReason: 'time-limit' } }, latency: { idleSamplesMs: [10, 11, 12], downloadLoadedSamplesMs: [], uploadLoadedSamplesMs: [], attemptedRequests: 12, failedRequests: 0, bloatDeltaMs: null }, download: { mbps: 30 }, upload: { mbps: 10 }, multiCdn: { measurementOrder: ['cloudflare'], fastly: { mbps: null }, gcore: { mbps: null } } });
test('quality warnings distinguish skipped CDN tests, missing throughput and failed HTTP probes', () => {
  const t = speed(); assert.deepEqual(speedQualityNotes(t), []);
  t.multiCdn.measurementOrder.push('fastly', 'gcore'); t.download.mbps = null; t.latency.failedRequests = 2; t.phases.download.stopReason = 'request-ended';
  const notes = speedQualityNotes(t);
  assert.equal(notes.length, 4); assert.ok(notes.some((n) => n.includes('跨 CDN 对照未完成')));
  assert.ok(notes.some((n) => n.includes('不等于网络丢包率')));
  assert.ok(speedGuides(t)[0].href.includes('proxy-latency-normal'));
  assert.ok(speedGuides(speed())[0].href.includes('professional-network-speedtest'));
});
