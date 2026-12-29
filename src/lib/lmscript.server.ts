const LMSCRIPT_ORIGIN = process.env.LMSCRIPT_ORIGIN || "https://lmscript.xyz";
const LMSCRIPT_API_BASE = `${LMSCRIPT_ORIGIN}/v2`;

export const LMSCRIPT_CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=86400";
export const LMSCRIPT_CDN_CACHE_CONTROL = "max-age=86400";
// A movie's answer holds stream links that die 6 hours after lmscript makes them.
export const LMSCRIPT_STREAMS_CACHE_CONTROL = "public, max-age=3600";
export const LMSCRIPT_STREAMS_CDN_CACHE_CONTROL = "max-age=3600";
export const LMSCRIPT_IMAGE_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const LMSCRIPT_IMAGE_CDN_CACHE_CONTROL = "max-age=31536000";

export function resolveLmscriptUrl(value: string) {
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  return new URL(value, LMSCRIPT_ORIGIN).toString();
}

const PROXY_URL = process.env.PROXY_URL || "http://localhost:3000";

function fetchViaProxy(proxiedUrl: string, extraHeaders?: Record<string, string>) {
  const req = new Request(proxiedUrl);
  // simple-proxy's /?destination= route refuses requests without this key.
  req.headers.set("X-Proxy-Key", process.env.PROXY_KEY ?? "");
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      req.headers.set(key, value);
    }
  }
  return fetch(req);
}

function fetchViaEnvProxy(url: string, extraHeaders?: Record<string, string>) {
  return fetchViaProxy(`${PROXY_URL}/?destination=${encodeURIComponent(url)}`, extraHeaders);
}

async function fetchLmscriptJsonVia(fetcher: typeof fetchViaEnvProxy, path: string) {
  const response = await fetcher(`${LMSCRIPT_API_BASE}${path}`, {
    accept: "application/json",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch lmscript data: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const fetchLmscriptJson = (path: string) => fetchLmscriptJsonVia(fetchViaEnvProxy, path);
export const fetchLmscriptDetailJson = (path: string) =>
  fetchLmscriptJsonVia(fetchViaEnvProxy, path);

export async function fetchLmscriptText(url: string) {
  const response = await fetchViaEnvProxy(resolveLmscriptUrl(url), {
    accept: "text/vtt,text/plain;q=0.9,*/*;q=0.1",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch subtitle file: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export async function fetchLmscript(url: string) {
  return fetchViaEnvProxy(resolveLmscriptUrl(url));
}
