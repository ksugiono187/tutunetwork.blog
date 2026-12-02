export const MEASUREMENT_VERSION = '2.0.0';

let activeSession: symbol | null = null;
/** Shared across client-side navigation, so detached pages cannot overlap a new test. */
export function acquireMeasurementSession(): (() => void) | null {
  if (activeSession) return null;
  const token = Symbol('measurement');
  activeSession = token;
  return () => { if (activeSession === token) activeSession = null; };
}

export function latencyStats(values: number[]) {
  const samples = values.filter((value) => Number.isFinite(value) && value >= 0);
  const sorted = [...samples].sort((a, b) => a - b);
  const count = samples.length;
  if (!count) return { count, median: null, min: null, p95: null, jitter: null, avg: null };
  const median = count % 2 ? sorted[(count - 1) / 2] : (sorted[count / 2 - 1] + sorted[count / 2]) / 2;
  const jitter = count < 2 ? null : samples.slice(1).reduce((sum, value, index) => sum + Math.abs(value - samples[index]), 0) / (count - 1);
  return { count, median, min: sorted[0], p95: sorted[Math.ceil(count * 0.95) - 1], jitter, avg: samples.reduce((a, b) => a + b, 0) / count };
}

export function latencyInflation(idle: number[], download: number[], upload: number[], minimum = 3) {
  const baseline = latencyStats(idle);
  const delta = (samples: number[]) => {
    const loaded = latencyStats(samples);
    return baseline.count >= minimum && loaded.count >= minimum && baseline.median !== null && loaded.median !== null
      ? Math.max(0, loaded.median - baseline.median) : null;
  };
  const downloadMs = delta(download);
  const uploadMs = delta(upload);
  const worstMs = downloadMs !== null && uploadMs !== null ? Math.max(downloadMs, uploadMs) : null;
  const grade = worstMs === null ? '样本不足' : worstMs < 5 ? 'A+' : worstMs < 20 ? 'A' : worstMs < 50 ? 'B' : worstMs < 100 ? 'C' : worstMs < 200 ? 'D' : 'F';
  return { downloadMs, uploadMs, worstMs, grade };
}

export function compareCdnResults(cloudflare: number | null, fastly: number | null, gcore: number | null) {
  const values = [cloudflare, fastly, gcore];
  if (values.some((value) => value === null || !Number.isFinite(value) || value <= 0)) return '对照未完成：至少一个目标未取得有效速率，不能判断三方均衡性';
  const rates = values as number[];
  return Math.min(...rates) / Math.max(...rates) < 0.2
    ? '本次目标间差异明显，请在相同条件下复测；结果不能单独证明针对性限速'
    : '本次三个目标均有有效结果；仅代表这些资源与本次测试条件';
}

/** Reserve before starting concurrent requests, so all workers share one payload cap. */
export function createByteBudget(limit: number) {
  let reserved = 0;
  if (!Number.isSafeInteger(limit) || limit < 0) throw new Error('Invalid byte budget');
  return {
    reserve(requested: number) {
      if (!Number.isSafeInteger(requested) || requested < 0) throw new Error('Invalid reservation');
      const bytes = Math.max(0, Math.min(Math.floor(requested), limit - reserved));
      reserved += bytes;
      return bytes;
    },
    get remaining() { return limit - reserved; },
    get reserved() { return reserved; },
  };
}

export function createMeasurementPhase(parent: AbortSignal, timeoutMs: number) {
  const controller = new AbortController();
  let stopReason = 'running';
  const stop = (reason: string) => {
    if (controller.signal.aborted) return;
    stopReason = reason;
    clearTimeout(timer);
    parent.removeEventListener('abort', onParentAbort);
    controller.abort(reason);
  };
  const onParentAbort = () => stop('cancelled');
  const timer = setTimeout(() => stop('time-limit'), timeoutMs);
  if (parent.aborted) stop('cancelled');
  else parent.addEventListener('abort', onParentAbort, { once: true });
  return { signal: controller.signal, finish: (reason = 'completed') => stop(reason), get stopReason() { return stopReason; } };
}

export async function readBoundedBody(response: Response, maximum: number, signal: AbortSignal, onBytes: (bytes: number) => void) {
  if (!response.body) throw new Error('Response body is unavailable');
  const reader = response.body.getReader();
  const cancel = () => { void reader.cancel(signal.reason).catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  let bytes = 0;
  try {
    while (bytes < maximum) {
      if (signal.aborted) throw new DOMException('Measurement cancelled', 'AbortError');
      const { value, done } = await reader.read();
      if (signal.aborted) throw new DOMException('Measurement cancelled', 'AbortError');
      if (done) break;
      const count = Math.min(value.byteLength, maximum - bytes);
      bytes += count;
      onBytes(count);
    }
    if (bytes >= maximum) await reader.cancel('payload-limit');
    return bytes;
  } finally {
    signal.removeEventListener('abort', cancel);
    reader.releaseLock();
  }
}

export type EvidenceState = 'observed' | 'attention' | 'unknown' | 'unavailable';
export interface ProbeEvidence { id: string; label: string; state: EvidenceState; source: string; detail: string; checkedAt?: string; complete?: boolean }

export function summarizeEvidence(checks: ProbeEvidence[]) {
  const completed = checks.filter((check) => check.complete !== false && (check.state === 'observed' || check.state === 'attention')).length;
  return { completed, total: checks.length, completionPct: checks.length ? Math.round(completed / checks.length * 100) : 0, attentionCount: checks.filter((check) => check.state === 'attention').length, unknownCount: checks.length - completed };
}

export function ipv6Prefix64(address: string): string | null {
  try {
    const normalized = new URL(`http://[${address}]/`).hostname.slice(1, -1);
    const [left, right] = normalized.split('::');
    const a = left ? left.split(':') : [];
    const b = right ? right.split(':') : [];
    const groups = normalized.includes('::') ? [...a, ...Array(8 - a.length - b.length).fill('0'), ...b] : a;
    return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(':');
  } catch { return null; }
}

export function isNonPublicAddress(address: string) {
  if (address.includes(':')) {
    const prefix = ipv6Prefix64(address);
    if (prefix === null) return true;
    const first = parseInt(prefix.split(':')[0], 16);
    const normalized = new URL(`http://[${address}]/`).hostname;
    return normalized === '[::]' || normalized === '[::1]' || (first & 0xfe00) === 0xfc00 || (first & 0xffc0) === 0xfe80 || (first & 0xff00) === 0xff00;
  }
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some((value) => !Number.isInteger(value) || value < 0 || value > 255)) return true;
  const [a, b] = parts;
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
