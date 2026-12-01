/**
 * Shared client-side utilities for tutunetwork.blog IP Diagnostics & Speed Test tools.
 */

export type BadgeTone = 'neutral' | 'good' | 'warn' | 'info' | 'danger';

export function getToneBadgeClass(tone: BadgeTone): string {
  if (tone === 'good') {
    return 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (tone === 'warn') {
    return 'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300';
  }
  if (tone === 'info') {
    return 'border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300';
  }
  if (tone === 'danger') {
    return 'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300';
  }
  return 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]';
}

export function setStatusBadge(
  el: HTMLElement | null,
  text: string,
  tone: BadgeTone,
  radiusClass = 'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
): void {
  if (!el) return;
  el.textContent = text;
  el.className = `inline-flex shrink-0 items-center whitespace-nowrap border ${radiusClass} ${getToneBadgeClass(tone)}`;
}

export function linkAbort(
  parentSignal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort(parentSignal?.reason);
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort(parentSignal.reason);
    else parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort('timeout'), timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
    },
  };
}

export async function timedJson<T>(
  url: string,
  timeoutMs = 4500,
  parentSignal?: AbortSignal,
  headers?: Record<string, string>,
): Promise<{ data: T; rtt: number }> {
  const linked = linkAbort(parentSignal, timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: linked.signal,
      headers,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as T;
    return { data, rtt: Math.round(performance.now() - start) };
  } finally {
    linked.cleanup();
  }
}

export async function timedText(
  url: string,
  timeoutMs = 4000,
  parentSignal?: AbortSignal,
): Promise<{ data: string; rtt: number }> {
  const linked = linkAbort(parentSignal, timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, { cache: 'no-store', signal: linked.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.text();
    return { data, rtt: Math.round(performance.now() - start) };
  } finally {
    linked.cleanup();
  }
}

export function formatTimestampSlug(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
