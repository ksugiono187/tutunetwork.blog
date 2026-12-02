const hidden = '已隐藏';
const locationKeys = new Set(['city', 'edgePop', 'colo', 'resolverGeo', 'domesticGeo', 'browserTz', 'exitTz', 'ptr']);

export function privacyEnabled(): boolean {
  return (document.getElementById('network-report-privacy') as HTMLInputElement | null)?.checked ?? true;
}

export function redactReportText(text: string, tokens: string[] = []): string {
  let result = text;
  for (const token of [...new Set(tokens)].sort((a, b) => b.length - a.length)) {
    if (token.length >= 2 && token !== '--') result = result.split(token).join(hidden);
  }
  result = result.replace(/(?<![\w:])(?:[a-f\d]{0,4}:){2,}[a-f\d:.]*(?![\w:])/gi, (value) => {
    try { new URL(`http://[${value}]/`); return '[IPv6 已隐藏]'; } catch { return value; }
  });
  return result.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (value) =>
    value.split('.').every((part) => Number(part) <= 255) ? '[IPv4 已隐藏]' : value);
}

export function privacyTokens(report: unknown): string[] {
  const tokens: string[] = [];
  const walk = (value: unknown) => {
    if (!value || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (locationKeys.has(key) && typeof item === 'string') tokens.push(item);
      else walk(item);
    }
  };
  walk(report);
  return tokens;
}

/** Copy only; the on-screen result and original report remain available to the user. */
export function privateReport<T>(report: T): T & { privacyMode: true } {
  const tokens = privacyTokens(report);
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') return redactReportText(value, tokens);
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, locationKeys.has(key) && typeof item === 'string' ? hidden : walk(item)]));
    return value;
  };
  return Object.assign(walk(report) as T & object, { privacyMode: true as const });
}
