export interface DnsblResponse {
  Status?: number;
  Answer?: Array<{ type?: number; data?: string }>;
}

export type DnsblResult = 'listed' | 'not-listed' | 'unknown';

/** Only provider-documented A records count as listings; errors stay unknown. */
export function classifyDnsblResponse(
  response: DnsblResponse | null | undefined,
  listedAnswers: readonly string[],
): DnsblResult {
  if (response?.Status === 3) return 'not-listed';
  if (response?.Status !== 0) return 'unknown';
  const addresses = (response.Answer ?? [])
    .filter((answer) => answer.type === 1)
    .map((answer) => answer.data?.trim());
  return addresses.some((address) => address !== undefined && listedAnswers.includes(address))
    ? 'listed'
    : 'unknown';
}

/** Registration and GeoIP are database hints, not proof of a server's location. */
export function compareRegistrationCountry(registration: string, geo: string): 'match' | 'mismatch' | 'unknown' {
  const registrationCode = registration.trim().toUpperCase();
  const geoCode = geo.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(registrationCode) || !/^[A-Z]{2}$/.test(geoCode)) return 'unknown';
  return registrationCode === geoCode ? 'match' : 'mismatch';
}
