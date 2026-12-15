import { isIP } from 'node:net';

const PRIVATE_V4 = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

const IP_V4 = 4;
const IP_V6 = 6;
const MAPPED_V4_PREFIX = '::ffff:';

/** Loopback, private, link-local and unique-local addresses are never called. */
export const isPrivateAddress = (address: string): boolean => {
  const version = isIP(address);
  if (version === IP_V4) return PRIVATE_V4.some(range => range.test(address));
  if (version === IP_V6) {
    const lower = address.toLowerCase();
    if (lower.startsWith(MAPPED_V4_PREFIX)) {
      return isPrivateAddress(lower.slice(MAPPED_V4_PREFIX.length));
    }
    return (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80')
    );
  }
  return false;
};

/** https, no credentials, and not a private address or local name. */
export const isPublicHttpsUrl = (raw: string): boolean => {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  return (
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    host !== 'localhost' &&
    !host.endsWith('.localhost') &&
    !host.endsWith('.local') &&
    !isPrivateAddress(host)
  );
};
