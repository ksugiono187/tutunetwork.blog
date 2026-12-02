import assert from 'node:assert/strict';
import { test } from 'node:test';
import { latencyStats, latencyInflation, compareCdnResults, createByteBudget, createMeasurementPhase, readBoundedBody, summarizeEvidence, ipv6Prefix64, isNonPublicAddress, acquireMeasurementSession } from '../src/utils/measurement.ts';
import { onRequestGet } from '../functions/api/edge-ip.js';

test('missing latency stays null and cannot receive an excellent load grade', () => {
  const empty = latencyStats([]);
  assert.equal(empty.median, null);
  assert.equal(empty.jitter, null);
  assert.equal(latencyStats([12]).jitter, null);
  assert.equal(latencyInflation([], [], []).grade, '样本不足');
  assert.equal(latencyInflation([10, 12, 11], [10, 12, 11], []).worstMs, null);
  assert.equal(latencyInflation([10], [10, 10, 10], [10, 10, 10]).worstMs, null);
});

test('latency retains observed spikes and uses nearest-rank percentiles', () => {
  const stats = latencyStats([10, 10, 10, 1000]);
  assert.equal(stats.p95, 1000);
  assert.equal(stats.jitter, 330);
  assert.equal(stats.avg, 257.5);
  assert.equal(latencyStats([10, NaN, -1, 20]).count, 2);
  assert.equal(latencyInflation([10, 10, 10], [20, 20, 20], [50, 50, 50]).worstMs, 40);
});

test('a missing CDN result cannot be called a balanced three-target measurement', () => {
  assert.match(compareCdnResults(100, 20, null), /未完成/);
  assert.match(compareCdnResults(100, NaN, 20), /未完成/);
  assert.match(compareCdnResults(100, 1, 100), /差异明显/);
  assert.match(compareCdnResults(100, 90, 80), /均有有效结果/);
});

test('concurrent workers cannot each spend the full payload allowance', async () => {
  const budget = createByteBudget(1000);
  const reservations = await Promise.all(Array.from({ length: 4 }, async () => budget.reserve(512)));
  assert.deepEqual(reservations, [512, 488, 0, 0]);
  assert.equal(budget.reserved, 1000);
  assert.equal(budget.remaining, 0);
  assert.throws(() => budget.reserve(NaN));
});

test('body accounting stops exactly at the reserved payload, not an oversized chunk', async () => {
  const parent = new AbortController();
  let counted = 0;
  const bytes = await readBoundedBody(new Response(new Uint8Array(32)), 7, parent.signal, (size) => { counted += size; });
  assert.equal(bytes, 7);
  assert.equal(counted, 7);
});

test('phase deadline cancels an in-flight body that never produces another byte', async () => {
  const parent = new AbortController();
  let cancelled = false;
  const response = new Response(new ReadableStream({ cancel() { cancelled = true; } }));
  const phase = createMeasurementPhase(parent.signal, 15);
  await assert.rejects(readBoundedBody(response, 100, phase.signal, () => {}), /cancelled/);
  assert.equal(cancelled, true);
  assert.equal(phase.stopReason, 'time-limit');
  phase.finish();
});

test('user cancellation propagates to phases and preserves its stop reason', () => {
  const parent = new AbortController();
  const phase = createMeasurementPhase(parent.signal, 1000);
  parent.abort();
  assert.equal(phase.signal.aborted, true);
  assert.equal(phase.stopReason, 'cancelled');
  phase.finish('completed');
  assert.equal(phase.stopReason, 'cancelled');
});

test('unavailable checks and partial warnings do not become completed safety passes', () => {
  const evidence = (state, complete) => ({ id: state, label: state, source: 'fixture', detail: '', state, complete });
  const coverage = summarizeEvidence([evidence('observed'), evidence('unknown'), evidence('unavailable'), evidence('attention', false)]);
  assert.equal(coverage.completionPct, 25);
  assert.equal(coverage.attentionCount, 1);
  assert.equal(coverage.unknownCount, 3);
});

test('IPv6 prefixes normalize compression and link-local/ULA ranges are non-public', () => {
  assert.equal(ipv6Prefix64('2001:db8::1234'), ipv6Prefix64('2001:0db8:0000:0000:0000:0000:0000:5678'));
  assert.notEqual(ipv6Prefix64('2001:db8:1::1'), ipv6Prefix64('2001:db8:2::1'));
  assert.equal(ipv6Prefix64('not-an-ip'), null);
  for (const ip of ['::1', '::', 'fe90::1', 'fc01::1', 'fd12::1', '100.64.1.2', '999.1.1.1']) assert.equal(isNonPublicAddress(ip), true, ip);
  assert.equal(isNonPublicAddress('2606:4700:4700::1111'), false);
});

test('one shared measurement session survives navigation and only its owner can release it', () => {
  const release = acquireMeasurementSession();
  assert.ok(release);
  assert.equal(acquireMeasurementSession(), null);
  release();
  const next = acquireMeasurementSession();
  assert.ok(next);
  release();
  assert.equal(acquireMeasurementSession(), null);
  next();
});

test('edge forwarding headers are exposed as observations, not a leak verdict', async () => {
  const request = new Request('https://tutunetwork.blog/api/edge-ip', { headers: { 'cf-connecting-ip': '192.0.2.1', via: 'trusted-gateway' } });
  const result = await onRequestGet({ request });
  const data = await result.json();
  assert.equal(data.proxyHeaders.hasForwardingHeaders, true);
  assert.equal('hasLeak' in data.proxyHeaders, false);
  assert.equal(result.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate');
});
