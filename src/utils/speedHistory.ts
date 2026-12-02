export const HISTORY_KEY = 'tutu-speed-history-v1';
export const HISTORY_LIMIT = 20;
export interface SpeedHistoryRecord {
  id: string; timestamp: string; label: string; measurementVersion: string;
  mode: 'single' | 'multi'; durationMode: 'standard' | 'endurance';
  downloadMbps: number | null; uploadMbps: number | null; idleMs: number | null;
  jitterMs: number | null; inflationMs: number | null; qualityNotes: string[];
}
const metric = (value: unknown): number | null => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;

/** Allowlist fields so IP addresses, location and unrelated report data cannot enter storage. */
export function parseHistory(raw: string | null): SpeedHistoryRecord[] {
  try {
    if (!raw || raw.length > 100000) return [];
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    const seen = new Set<string>();
    return entries.flatMap((entry) => {
      if (!entry || typeof entry !== 'object') return [];
      const e = entry as Record<string, unknown>;
      if (typeof e.id !== 'string' || !/^[\w-]{1,80}$/.test(e.id) || seen.has(e.id) || typeof e.timestamp !== 'string' || !Number.isFinite(Date.parse(e.timestamp)) || !['single', 'multi'].includes(String(e.mode)) || !['standard', 'endurance'].includes(String(e.durationMode)) || typeof e.measurementVersion !== 'string') return [];
      seen.add(e.id);
      return [{ id: e.id, timestamp: e.timestamp, label: typeof e.label === 'string' ? e.label.slice(0, 40) : '', measurementVersion: e.measurementVersion.slice(0, 20), mode: e.mode as SpeedHistoryRecord['mode'], durationMode: e.durationMode as SpeedHistoryRecord['durationMode'], downloadMbps: metric(e.downloadMbps), uploadMbps: metric(e.uploadMbps), idleMs: metric(e.idleMs), jitterMs: metric(e.jitterMs), inflationMs: metric(e.inflationMs), qualityNotes: Array.isArray(e.qualityNotes) ? e.qualityNotes.filter((v): v is string => typeof v === 'string').slice(0, 12).map((v) => v.slice(0, 200)) : [] }];
    }).slice(0, HISTORY_LIMIT);
  } catch { return []; }
}

export function metricDifference(before: number | null, after: number | null) {
  if (before === null || after === null) return null;
  return { absolute: after - before, percent: before > 0 ? (after - before) / before * 100 : null };
}

export function comparisonWarnings(a: SpeedHistoryRecord, b: SpeedHistoryRecord): string[] {
  return [a.mode !== b.mode ? '并发模式不同' : '', a.durationMode !== b.durationMode ? '采样模式不同' : '', a.measurementVersion !== b.measurementVersion ? '测量方法版本不同' : '', a.qualityNotes.length || b.qualityNotes.length ? '存在样本质量提示，请结合原始报告复核' : ''].filter(Boolean);
}
