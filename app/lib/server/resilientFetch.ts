type CacheEntry<T> = { value: T; expires: number };
const memoryCache = new Map<string, CacheEntry<unknown>>();

export async function resilientJson<T>(
  url: string,
  options: RequestInit & { cacheKey?: string; ttlMs?: number; retries?: number } = {},
): Promise<T> {
  const { cacheKey = url, ttlMs = 60_000, retries = 2, ...requestInit } = options;
  const cached = memoryCache.get(cacheKey) as CacheEntry<T> | undefined;
  if (cached && cached.expires > Date.now()) return cached.value;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...requestInit,
        headers: { "user-agent": "GeneDrNetwork-Investment/2.0", accept: "application/json", ...requestInit.headers },
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      const value = (await response.json()) as T;
      memoryCache.set(cacheKey, { value, expires: Date.now() + ttlMs });
      return value;
    } catch (error) {
      lastError = error;
      if (attempt < retries) await new Promise(resolve => setTimeout(resolve, 250 * 2 ** attempt));
    }
  }
  console.error("Provider request failed", { url: new URL(url).origin, error: String(lastError) });
  if (cached) {
    console.warn("Using stale cached provider response", { cacheKey });
    return cached.value;
  }
  throw lastError;
}

export function cachedValue<T>(key: string): T | null {
  return (memoryCache.get(key)?.value as T | undefined) ?? null;
}
