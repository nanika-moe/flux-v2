import { buildProxyLink } from "./proxy-link.server";

const PROXY_URL = process.env.PROXY_URL || "http://localhost:3000";

// Cloudflare and the browser each keep a movie's answer, and the links in it, for up to two days.
const LIFETIME = { min: 3 * 24 * 3600, step: 6 * 3600 };

export function buildStreamProxyUrl(upstreamUrl: string): string {
  const secret = process.env.URL_ENCRYPTION_KEY!;
  return buildProxyLink(PROXY_URL, secret, "m3u8", upstreamUrl, {}, LIFETIME);
}
