interface Entry {
  value: Promise<unknown>;
  expiresAt: number;
}

/**
 * In-memory cache of promises, so parallel callers share one request.
 * If a refresh fails, the expired value is served instead of the error.
 */
export class TtlCache {
  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly ttlMs: number,
    private readonly maxEntries: number,
  ) {}

  getOrLoad<T>(key: string, load: () => Promise<T>): Promise<T> {
    const previous = this.entries.get(key);
    if (previous && previous.expiresAt > Date.now()) {
      return previous.value as Promise<T>;
    }

    const value = load().catch((error: unknown) => {
      if (!previous) {
        this.entries.delete(key);
        throw error;
      }
      this.entries.set(key, previous);
      return previous.value as Promise<T>;
    });

    // Re-insert to move the key to the end: the first key is always the oldest.
    this.entries.delete(key);
    this.entries.set(key, { value, expiresAt: Date.now() + this.ttlMs });
    if (this.entries.size > this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    return value;
  }
}
