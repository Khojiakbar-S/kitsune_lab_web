const hits = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (hits.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    hits.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  hits.set(key, timestamps);

  // Xotira to'lib ketmasligi uchun eski yozuvlarni tozalash
  if (hits.size > 500) {
    for (const [k, times] of hits.entries()) {
      if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }

  return true;
}