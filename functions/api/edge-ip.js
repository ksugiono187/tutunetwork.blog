/**
 * Cloudflare Pages Function: /api/edge-ip
 * Extracts real client edge IP, ASN, geolocation, Cloudflare PoP (colo), HTTP protocol, and TLS cipher
 * from Cloudflare's edge `request.cf` metadata with zero logging or storage.
 */
export async function onRequestGet(context) {
  const { request } = context;
  const cf = request.cf || {};

  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    '';

  const payload = {
    source: 'cloudflare-pages-edge',
    ip,
    isIpv6: ip.includes(':'),
    asn: cf.asn || null,
    asOrganization: cf.asOrganization || null,
    country: cf.country || request.headers.get('cf-ipcountry') || null,
    region: cf.region || null,
    city: cf.city || null,
    timezone: cf.timezone || null,
    colo: cf.colo || null,
    httpProtocol: cf.httpProtocol || null,
    tlsVersion: cf.tlsVersion || null,
    tlsCipher: cf.tlsCipher || null,
    acceptLanguage: request.headers.get('accept-language') || null,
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
