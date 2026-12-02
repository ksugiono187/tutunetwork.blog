/**
 * Cloudflare Pages Function: /api/edge-ip
 * Extracts real client edge IP, ASN, geolocation, Cloudflare PoP (colo), HTTP protocol,
 * TLS cipher, and forwarding-header observations. This handler does not persist results; platform logs are separate.
 */
export async function onRequestGet(context) {
  const { request } = context;
  const cf = request.cf || {};
  const headers = request.headers;

  const ip = headers.get('cf-connecting-ip') || headers.get('x-real-ip') || '';
  const xffRaw = headers.get('x-forwarded-for') || '';
  const xffHops = xffRaw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const extraForwardedIps = xffHops.filter((hop) => hop !== ip);
  const viaHeader = headers.get('via') || null;
  const forwardedHeader = headers.get('forwarded') || null;
  const trueClientIp = headers.get('true-client-ip') || null;
  const hasForwardingHeaders = Boolean(
    viaHeader ||
      forwardedHeader ||
      extraForwardedIps.length > 0 ||
      (trueClientIp && trueClientIp !== ip),
  );

  const payload = {
    source: 'cloudflare-pages-edge',
    ip,
    isIpv6: ip.includes(':'),
    asn: cf.asn || null,
    asOrganization: cf.asOrganization || null,
    country: cf.country || headers.get('cf-ipcountry') || null,
    region: cf.region || null,
    city: cf.city || null,
    timezone: cf.timezone || null,
    colo: cf.colo || null,
    continent: cf.continent || null,
    httpProtocol: cf.httpProtocol || null,
    tlsVersion: cf.tlsVersion || null,
    tlsCipher: cf.tlsCipher || null,
    acceptLanguage: headers.get('accept-language') || null,
    proxyHeaders: {
      hasForwardingHeaders,
      via: viaHeader,
      forwarded: forwardedHeader,
      extraHops: extraForwardedIps.slice(0, 4),
    },
    timestamp: new Date().toISOString(),
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
