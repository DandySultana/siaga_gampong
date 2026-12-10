import fs from 'fs';
import path from 'path';

interface CacheEntry<T> {
  value: T;
  fetchedAtMs: number;
  fetchedAtIso: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const SNAPSHOT_PATH = path.join(DATA_DIR, 'cache-snapshot.json');

/**
 * In-memory + disk-persisted TTL cache.
 * Guarantees MAGMA API is never polled more frequently than configured,
 * and allows stale-labeled fallback responses if upstream is unreachable.
 */
export class CacheStore {
  private entries = new Map<string, CacheEntry<unknown>>();

  constructor() {
    this.loadFromDisk();
  }

  get<T>(key: string, ttlSeconds: number): { value: T; isStale: boolean; fetchedAtIso: string } | null {
    const entry = this.entries.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    const ageMs = Date.now() - entry.fetchedAtMs;
    const isStale = ageMs > ttlSeconds * 1000;
    return {
      value: entry.value,
      isStale,
      fetchedAtIso: entry.fetchedAtIso,
    };
  }

  set<T>(key: string, value: T): void {
    const now = new Date();
    this.entries.set(key, {
      value,
      fetchedAtMs: now.getTime(),
      fetchedAtIso: now.toISOString(),
    });
    this.persistToDisk();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(SNAPSHOT_PATH)) return;
      const raw = fs.readFileSync(SNAPSHOT_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, CacheEntry<unknown>>;
      for (const [k, v] of Object.entries(parsed)) {
        this.entries.set(k, v);
      }
    } catch {
      // Start fresh if snapshot is unreadable
    }
  }

  private persistToDisk(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const obj: Record<string, CacheEntry<unknown>> = {};
      for (const [k, v] of this.entries.entries()) {
        obj[k] = v;
      }
      fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(obj, null, 2), 'utf8');
    } catch {
      // Ignore disk write issues on read-only containers
    }
  }
}

export const cacheStore = new CacheStore();
