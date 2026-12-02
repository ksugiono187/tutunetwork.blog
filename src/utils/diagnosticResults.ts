import type { ProbeEvidence } from './measurement';

/** Cache settled probe outcomes, including failures, so a retry never contacts other groups. */
export function createProbeCache() {
  const values = new Map<string, PromiseSettledResult<unknown>>();
  const timestamps = new Map<string, string>();
  return {
    clear() { values.clear(); timestamps.clear(); },
    checkedAt(group: string) { return timestamps.get(group); },
    async run<T>(key: string, group: string, selected: string | undefined, task: () => Promise<T>): Promise<T> {
      if (selected && selected !== group) {
        const cached = values.get(key);
        if (!cached) throw new Error('No previous observation');
        if (cached.status === 'rejected') throw cached.reason;
        return cached.value as T;
      }
      try {
        const value = await task();
        values.set(key, { status: 'fulfilled', value });
        return value;
      } catch (reason) { values.set(key, { status: 'rejected', reason }); throw reason; }
      finally { timestamps.set(group, new Date().toISOString()); }
    },
  };
}

export interface DiagnosticGuide { title: string; detail: string; href: string }
export function ipGuides(checks: ProbeEvidence[]): DiagnosticGuide[] {
  const result: DiagnosticGuide[] = [];
  const needs = (ids: string[]) => checks.some((check) => ids.includes(check.id) && (check.state !== 'observed' || check.complete === false));
  if (needs(['dns'])) result.push({ title: '核对 DNS 解析路径', detail: '探针未知或存在地区差异时，先核对客户端 DNS 设置，再复测该项；这不能单独证明 DNS 泄漏。', href: '/blog/dns-leak-prevention-and-latency-tuning/' });
  if (needs(['ipv6', 'webrtc'])) result.push({ title: '排查 IPv6 与 WebRTC 路径', detail: '核对双栈路由和浏览器设置；探针超时或没有公网候选时仍属未知。', href: '/blog/ipv6-webrtc-leak-and-system-clock-tls-troubleshooting/' });
  if (needs(['ipv4', 'baseline', 'headers'])) result.push({ title: '按顺序排查连接与出口', detail: '先检查代理端口、规则和目标响应；切换网络或节点后请重新全面检测，避免比较不同时刻的出口。', href: '/blog/proxy-latency-normal-websites-not-loading/' });
  if (needs(['registration', 'dnsbl'])) result.push({ title: '理解登记与名单结果', detail: '登记接口或名单回答失败时可单项重试；未命中名单不等于安全或解锁保证。', href: '/blog/professional-ip-purity-native-broadcast-leak-audit-guide/' });
  if (!result.length) result.push({ title: '了解本次检测的使用边界', detail: '本次项目已返回结果，仍不代表所有应用使用相同路径，也不保证平台可用性。', href: '/blog/professional-ip-purity-native-broadcast-leak-audit-guide/' });
  return result;
}

export interface SpeedQualityInput {
  durationMs: number; qualityNotes: string[];
  phases: Record<string, { durationMs: number; payloadBytes: number; reservedBytes: number; stopReason: string }>;
  latency: { idleSamplesMs: number[]; downloadLoadedSamplesMs: number[]; uploadLoadedSamplesMs: number[]; attemptedRequests: number; failedRequests: number; bloatDeltaMs: number | null };
  download: { mbps: number | null }; upload: { mbps: number | null };
  multiCdn: { measurementOrder: string[]; fastly: { mbps: number | null }; gcore: { mbps: number | null } };
}
export function speedQualityNotes(t: SpeedQualityInput): string[] {
  const notes = [...t.qualityNotes];
  if (t.download.mbps === null) notes.push('未取得有效下载速率，请检查目标连通性后复测');
  if (t.upload.mbps === null) notes.push('未取得已确认上传载荷，请检查上传限制后复测');
  if (t.latency.failedRequests) notes.push(`空载 HTTP 请求失败 ${t.latency.failedRequests}/${t.latency.attemptedRequests}；不等于网络丢包率`);
  if (t.multiCdn.measurementOrder.length > 1 && (t.multiCdn.fastly.mbps === null || t.multiCdn.gcore.mbps === null)) notes.push('跨 CDN 对照未完成，不能判断三个目标是否均衡；可在相同条件下重新测速');
  for (const [name, phase] of Object.entries(t.phases)) {
    if (phase.stopReason === 'request-ended') notes.push(`${name === 'download' ? '下载' : '上传'}请求在时间或载荷预算前结束，建议复测`);
  }
  return [...new Set(notes)];
}

export function speedGuides(t: SpeedQualityInput): DiagnosticGuide[] {
  if (t.download.mbps === null || t.upload.mbps === null || t.latency.failedRequests > 0) return [{ title: '先排查请求失败与连通性', detail: '检查代理端口、DNS 和测试目标是否可达，恢复后以相同模式复测。', href: '/blog/proxy-latency-normal-websites-not-loading/' }];
  return [{ title: t.latency.bloatDeltaMs !== null && t.latency.bloatDeltaMs >= 50 ? '复测负载时的延迟变化' : '按相同条件复测与比较', detail: t.latency.bloatDeltaMs === null ? '负载样本不足时保留未知；保持页面在前台，减少其他流量后再测。' : '保持设备、接入方式和并发模式一致，结合样本量和历史记录比较；一次结果不能认定限速。', href: '/blog/professional-network-speedtest-engineering-guide/' }];
}

export function renderGuides(container: HTMLElement | null, guides: DiagnosticGuide[]) {
  if (!container) return;
  container.replaceChildren(...guides.map((guide) => {
    const item = document.createElement('li'); item.className = 'rounded-lg border border-[var(--border-subtle)] p-3';
    const link = document.createElement('a'); link.href = guide.href; link.textContent = guide.title; link.className = 'font-semibold text-[var(--accent)] hover:underline';
    const detail = document.createElement('p'); detail.textContent = guide.detail; detail.className = 'mt-1 text-sm leading-relaxed text-[var(--text-secondary)]';
    item.append(link, detail); return item;
  }));
}
