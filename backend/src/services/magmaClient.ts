import fs from 'fs';
import path from 'path';
import { env } from '../config/env';
import { MagmaMyLocationResponse } from '../types/geohazard';
import { cacheStore } from './cacheStore';

interface TokenState {
  token: string;
  expiredAt?: string;
  lastLoginAttemptMs: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TOKEN_FILE = path.join(DATA_DIR, 'token-state.json');

// Hard 65-minute cooldown between login calls to strictly obey MAGMA's 1 login/hour limit
const MIN_LOGIN_INTERVAL_MS = 65 * 60 * 1000;

export interface MagmaVolcanoListItem {
  ga_code: string;
  ga_nama_gapi: string;
  ga_kab_gapi: string;
  ga_prov_gapi: string;
  ga_elev_gapi: number;
  ga_lat_gapi: number;
  ga_lon_gapi: number;
  ga_status: number;
  since?: {
    date?: string;
    timezone?: string;
  };
}

export interface MagmaVarItem {
  gunung_api: {
    code: string;
    nama: string;
    deskripsi: string;
    status: number;
    koordinat: { latitude: number; longitude: number };
    elevation: number;
  };
  laporan_terakhir: {
    noticenumber: string;
    tanggal: string;
    dibuat_oleh: string;
    visual?: { deskripsi?: string; lainnya?: string; foto?: string | null };
    klimatologi?: { deskripsi?: string };
    gempa?: { deskripsi?: string[] };
    rekomendasi?: string;
  };
}

export interface MagmaGroundMovementItem {
  id: string;
  judul: string;
  pelapor?: string;
  local_datetime?: string;
  updated_at?: string;
  time_zone?: string;
  iso_datetime?: string;
  latitude?: number;
  longitude?: number;
  provinsi?: string;
  kabupaten_kota?: string;
  kecamatan?: string;
  kelurahan?: string;
  deskripsi?: string;
  kerentanan?: string | null;
  rekomendasi?: string | null;
}

export interface MagmaEarthquakeItem {
  id: string;
  judul: string;
  deskripsi?: string;
  rekomendasi?: string;
  local_datetime?: string;
  time_zone?: string;
  magnitude?: number;
  kedalaman?: number;
  latitude?: number;
  longitude?: number;
  lokasi?: string;
  kota_terdekat?: string;
  intensitas?: string | null;
  berpotensi_tsunami?: boolean;
}

/**
 * Official MAGMA Indonesia Open API v2 server-side client.
 * - Keeps App ID, Secret Key, and Bearer Token strictly on backend.
 * - Reuses Bearer Token across restarts and enforces >= 65 min login cooldown (1 login/hour rule).
 * - Uses TTL cache & 429 Retry-After respect to stay well within 60 req/min & 5,000 req/day.
 */
class MagmaClient {
  private tokenState: TokenState | null = null;
  private retryAfterUntilMs = 0;

  constructor() {
    this.loadTokenState();
  }

  private loadTokenState(): void {
    if (env.MAGMA_BEARER_TOKEN) {
      this.tokenState = {
        token: env.MAGMA_BEARER_TOKEN,
        lastLoginAttemptMs: Date.now(),
      };
      return;
    }
    try {
      if (!fs.existsSync(TOKEN_FILE)) return;
      const raw = fs.readFileSync(TOKEN_FILE, 'utf8');
      this.tokenState = JSON.parse(raw) as TokenState;
    } catch {
      this.tokenState = null;
    }
  }

  private saveTokenState(state: TokenState): void {
    this.tokenState = state;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(TOKEN_FILE, JSON.stringify(state, null, 2), 'utf8');
    } catch {
      // Ignore if filesystem is read-only
    }
  }

  private async ensureBearerToken(): Promise<string | null> {
    if (!env.hasRealMagmaCredentials) {
      return null;
    }

    if (this.tokenState?.token) {
      return this.tokenState.token;
    }

    const now = Date.now();
    if (
      this.tokenState?.lastLoginAttemptMs &&
      now - this.tokenState.lastLoginAttemptMs < MIN_LOGIN_INTERVAL_MS
    ) {
      return null;
    }

    // Record login attempt BEFORE sending request so failed attempts still obey rate limits
    this.saveTokenState({
      token: this.tokenState?.token ?? '',
      expiredAt: this.tokenState?.expiredAt,
      lastLoginAttemptMs: now,
    });

    const url =
      `${env.MAGMA_API_BASE_URL}/api/login/stakeholder` +
      `?app_id=${encodeURIComponent(env.MAGMA_APP_ID)}` +
      `&secret_key=${encodeURIComponent(env.MAGMA_SECRET_KEY)}`;

    const res = await fetch(url, { method: 'POST', headers: { Accept: 'application/json' } });
    if (res.status === 429) {
      const retrySec = Number(res.headers.get('Retry-After') || '3600');
      this.retryAfterUntilMs = Date.now() + retrySec * 1000;
      return null;
    }
    if (!res.ok) {
      throw new Error(`MAGMA login failed with HTTP ${res.status}`);
    }

    const data = (await res.json()) as { token?: string; expired_at?: string };
    if (!data.token) {
      throw new Error('MAGMA login response missing token');
    }

    this.saveTokenState({
      token: data.token,
      expiredAt: data.expired_at,
      lastLoginAttemptMs: now,
    });
    return data.token;
  }

  private async fetchAuthedJsonWithMeta<T>(
    endpointPath: string,
    cacheKey: string
  ): Promise<{ data: T | null; isStale: boolean; fetchedAtIso: string | null }> {
    const cached = cacheStore.get<T>(cacheKey, env.CACHE_TTL_SECONDS);
    if (cached && !cached.isStale) {
      return { data: cached.value, isStale: false, fetchedAtIso: cached.fetchedAtIso };
    }

    if (!env.hasRealMagmaCredentials || Date.now() < this.retryAfterUntilMs) {
      return {
        data: cached?.value ?? null,
        isStale: Boolean(cached),
        fetchedAtIso: cached?.fetchedAtIso ?? null,
      };
    }

    const token = await this.ensureBearerToken();
    if (!token) {
      return {
        data: cached?.value ?? null,
        isStale: Boolean(cached),
        fetchedAtIso: cached?.fetchedAtIso ?? null,
      };
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`${env.MAGMA_API_BASE_URL}${endpointPath}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status === 429) {
        const retrySec = Number(res.headers.get('Retry-After') || '60');
        this.retryAfterUntilMs = Date.now() + retrySec * 1000;
        return {
          data: cached?.value ?? null,
          isStale: Boolean(cached),
          fetchedAtIso: cached?.fetchedAtIso ?? null,
        };
      }

      if (res.status === 401) {
        // Persist cleared token to disk so restarts do not keep sending revoked token
        if (this.tokenState) {
          this.saveTokenState({
            ...this.tokenState,
            token: '',
          });
        }
        return {
          data: cached?.value ?? null,
          isStale: Boolean(cached),
          fetchedAtIso: cached?.fetchedAtIso ?? null,
        };
      }

      if (!res.ok) {
        throw new Error(`MAGMA HTTP ${res.status} for ${endpointPath}`);
      }

      const json = (await res.json()) as T;
      cacheStore.set(cacheKey, json);
      return { data: json, isStale: false, fetchedAtIso: new Date().toISOString() };
    } catch {
      return {
        data: cached?.value ?? null,
        isStale: Boolean(cached),
        fetchedAtIso: cached?.fetchedAtIso ?? null,
      };
    }
  }

  private async fetchAuthedJson<T>(endpointPath: string, cacheKey: string): Promise<T | null> {
    const result = await this.fetchAuthedJsonWithMeta<T>(endpointPath, cacheKey);
    return result.data;
  }

  /**
   * Public MAGMA Geospatial API — NO Bearer token required!
   * Returns official PVMBG administrative area + KRB hazard zones for a coordinate.
   */
  async getMyLocation(lat: number, lng: number): Promise<MagmaMyLocationResponse | null> {
    const roundedKey = `magma_myloc_${lat.toFixed(3)}_${lng.toFixed(3)}`;
    const cached = cacheStore.get<MagmaMyLocationResponse>(roundedKey, env.CACHE_TTL_SECONDS);
    if (cached && !cached.isStale) {
      return cached.value;
    }

    if (!env.ENABLE_PUBLIC_GEOHAZARD_LIVE) {
      return cached?.value ?? null;
    }

    try {
      const url =
        `${env.MAGMA_API_BASE_URL}/api/public/geohazard/my-location` +
        `?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`MAGMA my-location HTTP ${res.status}`);
      }

      const json = (await res.json()) as MagmaMyLocationResponse;
      cacheStore.set(roundedKey, json);
      return json;
    } catch {
      return cached?.value ?? null;
    }
  }

  async getVolcanoListWithMeta() {
    return this.fetchAuthedJsonWithMeta<MagmaVolcanoListItem[]>('/api/v2/volcano/list', 'magma_volcano_list');
  }

  async getVolcanoVarListWithMeta() {
    return this.fetchAuthedJsonWithMeta<MagmaVarItem[]>('/api/v2/volcano/var', 'magma_volcano_var');
  }

  async getGroundMovementByCityWithMeta(provinceId: string, cityId: string) {
    return this.fetchAuthedJsonWithMeta<{ data?: MagmaGroundMovementItem[] }>(
      `/api/v2/ground-movement/filter?province_id=${encodeURIComponent(provinceId)}&city_id=${encodeURIComponent(cityId)}&page=1`,
      `magma_gm_${provinceId}_${cityId}`
    );
  }

  async getLatestVolcanoEruptionsWithMeta() {
    return this.fetchAuthedJsonWithMeta<{
      data?: {
        id: string;
        code_ga: string;
        nama_gunung_api: string;
        local_datetime?: string;
        tingkat_aktivitas?: string;
        rekomendasi?: string;
        deskripsi?: { visual?: string; instrumental?: string };
      }[];
    }>('/api/v2/volcano/ven?page=1', 'magma_volcano_ven');
  }

  async getEarthquakesBySearchWithMeta(search: string) {
    return this.fetchAuthedJsonWithMeta<{ data?: MagmaEarthquakeItem[] }>(
      `/api/v2/earthquake-tsunami/filter?search=${encodeURIComponent(search)}&page=1`,
      `magma_eq_${search.toLowerCase()}`
    );
  }

  async getVolcanoList(): Promise<MagmaVolcanoListItem[] | null> {
    return this.fetchAuthedJson<MagmaVolcanoListItem[]>('/api/v2/volcano/list', 'magma_volcano_list');
  }

  async getVolcanoVarList(): Promise<MagmaVarItem[] | null> {
    return this.fetchAuthedJson<MagmaVarItem[]>('/api/v2/volcano/var', 'magma_volcano_var');
  }

  async getGroundMovementByCity(
    provinceId: string,
    cityId: string
  ): Promise<{ data?: MagmaGroundMovementItem[] } | null> {
    return this.fetchAuthedJson<{ data?: MagmaGroundMovementItem[] }>(
      `/api/v2/ground-movement/filter?province_id=${encodeURIComponent(provinceId)}&city_id=${encodeURIComponent(cityId)}&page=1`,
      `magma_gm_${provinceId}_${cityId}`
    );
  }

  async getGroundMovementById(
    id: string
  ): Promise<{
    success?: boolean;
    data?: {
      laporan?: {
        id?: string;
        judul?: string;
        deskripsi?: string;
        local_datetime?: string;
        updated_at?: string;
      };
      rekomendasi?: string[] | null;
    };
  } | null> {
    return this.fetchAuthedJson(
      `/api/v2/ground-movement/${encodeURIComponent(id)}`,
      `magma_gm_detail_${id}`
    );
  }

  async getLatestVolcanoEruptions(): Promise<{
    data?: {
      id: string;
      code_ga: string;
      nama_gunung_api: string;
      local_datetime?: string;
      tingkat_aktivitas?: string;
      rekomendasi?: string;
      deskripsi?: { visual?: string; instrumental?: string };
    }[];
  } | null> {
    return this.fetchAuthedJson('/api/v2/volcano/ven?page=1', 'magma_volcano_ven');
  }

  async getEarthquakesBySearch(
    search: string
  ): Promise<{ data?: MagmaEarthquakeItem[] } | null> {
    return this.fetchAuthedJson<{ data?: MagmaEarthquakeItem[] }>(
      `/api/v2/earthquake-tsunami/filter?search=${encodeURIComponent(search)}&page=1`,
      `magma_eq_${search.toLowerCase()}`
    );
  }

  async getAcehCities(provinceId = '11'): Promise<{ data?: { id: string; name: string }[] } | null> {
    return this.fetchAuthedJson<{ data?: { id: string; name: string }[] }>(
      `/api/v2/area/provinces/${encodeURIComponent(provinceId)}/cities`,
      `magma_cities_${provinceId}`
    );
  }
}

export const magmaClient = new MagmaClient();
