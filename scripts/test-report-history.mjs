import assert from 'node:assert/strict';
import { test } from 'node:test';
import { privateReport, privacyTokens, redactReportText } from '../src/utils/reportPrivacy.ts';
import { parseHistory, metricDifference, comparisonWarnings, HISTORY_LIMIT } from '../src/utils/speedHistory.ts';
import { timedJson, linkAbort } from '../src/utils/networkTools.ts';

test('privacy removes nested IPv4, compressed/mapped IPv6, city and location text without changing original', () => {
  const report = { ipv4: { ip: '203.0.113.9', city: 'Bangsar South', edgePop: 'KUL' }, ipv6: { ip: '2001:db8::1234' }, dns: '::ffff:192.168.1.1', ptr: 'customer.example.com', environment: { browserTz: 'Asia/Shanghai' }, checks: [{ detail: '203.0.113.9 / Bangsar South / 2001:db8::1234 / KUL / Asia/Shanghai / customer.example.com' }], value: null, count: 3 };
  const masked = privateReport(report);
  const json = JSON.stringify(masked);
  for (const secret of ['203.0.113.9', '2001:db8::1234', '192.168.1.1', 'Bangsar South', 'KUL', 'Asia/Shanghai', 'customer.example.com']) assert.ok(!json.includes(secret), secret);
  assert.equal(masked.count, 3); assert.equal(masked.value, null); assert.equal(masked.privacyMode, true);
  assert.equal(report.ipv4.ip, '203.0.113.9');
  const text = redactReportText('Bangsar South at 12:34:56 (203.0.113.9) [2001:db8::1234]', privacyTokens(report));
  assert.ok(!text.includes('Bangsar South')); assert.ok(!text.includes('203.0.113.9')); assert.ok(!text.includes('2001:db8'));
  assert.ok(text.includes('12:34:56'));
});

const record = (id = 'a') => ({ id, timestamp: '2026-12-02T10:00:00Z', label: '晚高峰', measurementVersion: '2.0.0', mode: 'single', durationMode: 'standard', downloadMbps: 100, uploadMbps: 20, idleMs: 50, jitterMs: 5, inflationMs: null, qualityNotes: [] });

test('history whitelists metrics and rejects malformed storage, duplicates, invalid numbers and oversized input', () => {
  const result = parseHistory(JSON.stringify([{ ...record(), ip: '203.0.113.9', city: 'private city', downloadMbps: -10, uploadMbps: '200' }, record(), { ...record('bad'), mode: 'other' }, { ...record('bad-time'), timestamp: 'nonsense' }]));
  assert.equal(result.length, 1); assert.equal(result[0].downloadMbps, null); assert.equal(result[0].uploadMbps, null);
  assert.ok(!JSON.stringify(result).includes('203.0.113.9')); assert.ok(!JSON.stringify(result).includes('private city'));
  for (const value of [null, '{broken', '{}', 'x'.repeat(100001)]) assert.deepEqual(parseHistory(value), []);
  assert.equal(parseHistory(JSON.stringify(Array.from({ length: 30 }, (_, i) => record(`id-${i}`)))).length, HISTORY_LIMIT);
});

test('comparison preserves unknown and zero baselines and flags incompatible conditions', () => {
  assert.equal(metricDifference(null, 100), null);
  assert.deepEqual(metricDifference(0, 10), { absolute: 10, percent: null });
  assert.deepEqual(metricDifference(100, 80), { absolute: -20, percent: -20 });
  assert.equal(comparisonWarnings(record(), record('b')).length, 0);
  assert.equal(comparisonWarnings(record(), { ...record('b'), mode: 'multi', durationMode: 'endurance', measurementVersion: 'old', qualityNotes: ['采样不足'] }).length, 4);
});

test('parent cancellation terminates outstanding IP requests and handles an already aborted parent', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (_url, { signal }) => new Promise((_resolve, reject) => {
    if (signal.aborted) reject(new DOMException('Aborted', 'AbortError'));
    else signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
  try {
    const parent = new AbortController();
    const tasks = Array.from({ length: 4 }, () => timedJson('https://example.com/probe', 10000, parent.signal));
    parent.abort('user-stop');
    assert.ok((await Promise.allSettled(tasks)).every((result) => result.status === 'rejected'));
    await assert.rejects(timedJson('https://example.com/probe', 10000, parent.signal));
    const linked = linkAbort(parent.signal, 10000); assert.equal(linked.signal.reason, 'user-stop'); linked.cleanup();
  } finally { globalThis.fetch = original; }
});
