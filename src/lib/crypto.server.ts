import { buildProxyLink } from "./proxy-link.server";

// lmscript ties its stream links to the IP that asked for them. So PROXY_URL must be a host with
// one server behind it (flux-proxy.nanika.moe); proxy.nanika.moe has two, with different IPs.
const PROXY_URL = process.env.PROXY_URL || "http://localhost:3000";

// Much longer than the caches that hold a movie's answer; the upstream link dies first.
const LIFETIME = { min: 3 * 24 * 3600, step: 6 * 3600 };

export function buildStreamProxyUrl(upstreamUrl: string): string {
  const secret = process.env.URL_ENCRYPTION_KEY!;
  return buildProxyLink(PROXY_URL, secret, "m3u8", upstreamUrl, {}, LIFETIME);
}
