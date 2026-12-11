interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class AdaptiveUICache<T> {
  private store = new Map<string, CacheEntry<T>>();
  private inFlight = new Map<string, Promise<T>>();

  constructor(private readonly ttlMs: number) {}

  public get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  public set(key: string, value: T): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  public async getOrCompute(
    key: string,
    computeFn: () => Promise<{ value: T; cacheable: boolean }>,
  ): Promise<{ value: T; cached: boolean }> {
    const hit = this.get(key);
    if (hit) {
      return { value: hit, cached: true };
    }

    const existingFlight = this.inFlight.get(key);
    if (existingFlight) {
      const value = await existingFlight;
      return { value, cached: true };
    }

    const promise = (async () => {
      try {
        const { value, cacheable } = await computeFn();
        if (cacheable) {
          this.set(key, value);
        }
        return value;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, promise);
    const value = await promise;
    return { value, cached: false };
  }

  public clear(): void {
    this.store.clear();
    this.inFlight.clear();
  }
}
