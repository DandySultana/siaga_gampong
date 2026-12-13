import { NativeModules, Platform } from 'react-native';
import { MOCK_MAGMA_SUMMARIES } from '../data/mockMagmaData';
import { findNearestRegion } from '../data/regions';
import { HazardCardData, HazardCategory, RegionGeohazardSummary, RegionId } from '../types/geohazard';
import { loadCachedSummary, saveCachedSummary } from './storageService';

/**
 * Resolves the backend API URL safely across Web, Android Emulator, and physical Android Expo Go.
 * When EXPO_PUBLIC_API_BASE_URL is not set, automatically extracts the dev machine LAN IP
 * from Metro's scriptURL on Android so physical phones connect to the laptop's backend on port 4000.
 */
function resolveApiBaseUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configured && configured.trim().length > 0) {
    return configured.replace(/\/$/, '');
  }

  if (Platform.OS === 'android') {
    try {
      const scriptURL: string | undefined = NativeModules?.SourceCode?.scriptURL;
      if (scriptURL) {
        const match = scriptURL.match(/^https?:\/\/([^:/]+)/i);
        if (match?.[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
          return `http://${match[1]}:4000`;
        }
      }
    } catch {
      // Fall back to Android emulator host alias
    }
    return 'http://10.0.2.2:4000';
  }

  // On deployed HTTPS hosts (e.g. Vercel) without EXPO_PUBLIC_API_BASE_URL configured,
  // skip trying http://localhost:4000 so offline archive cache loads instantaneously.
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return null;
    }
  }

  return 'http://localhost:4000';
}

const API_BASE_URL = resolveApiBaseUrl();
const USE_MOCK_DATA = (process.env.EXPO_PUBLIC_USE_MOCK_DATA ?? 'false') === 'true';

export interface MyLocationLookupResult {
  regionId: RegionId;
  regionName: string;
  magmaDetectedArea?: string;
  magmaZones: string[];
  usedLiveBackend: boolean;
}

export async function fetchRegionSummary(
  regionId: RegionId,
  options: { simulateOffline?: boolean } = {}
): Promise<RegionGeohazardSummary> {
  if (options.simulateOffline) {
    const cached = await loadCachedSummary(regionId);
    const base = cached?.summary ?? MOCK_MAGMA_SUMMARIES[regionId];
    return {
      ...base,
      isOfflineCache: true,
      isStaleCache: true,
    };
  }

  if (USE_MOCK_DATA || !API_BASE_URL) {
    const cached = await loadCachedSummary(regionId);
    const mockData: RegionGeohazardSummary = {
      ...(cached?.summary ?? MOCK_MAGMA_SUMMARIES[regionId]),
      isOfflineCache: true,
      isStaleCache: true,
    };
    await saveCachedSummary(mockData);
    return mockData;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(
      `${API_BASE_URL}/api/summary?region=${encodeURIComponent(regionId)}`,
      {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Backend HTTP ${response.status}`);
    }
    const data = (await response.json()) as RegionGeohazardSummary;
    // Preserve backend stale/offline flags so expired cache is never shown as live (Lampiran Bagian 8 angka 4)
    const syncedData: RegionGeohazardSummary = {
      ...data,
      isOfflineCache: Boolean(data.isOfflineCache),
      isStaleCache: Boolean(data.isStaleCache),
    };
    await saveCachedSummary(syncedData);
    return syncedData;
  } catch {
    const cached = await loadCachedSummary(regionId);
    if (cached?.summary) {
      return {
        ...cached.summary,
        isOfflineCache: true,
        isStaleCache: true,
      };
    }
    // Always flag offline/stale when falling back to bundled archive data (Lampiran Bagian 8 angka 4)
    return {
      ...MOCK_MAGMA_SUMMARIES[regionId],
      isOfflineCache: true,
      isStaleCache: true,
    };
  }
}

export async function fetchHazardDetail(
  regionId: RegionId,
  category: HazardCategory
): Promise<HazardCardData | null> {
  if (USE_MOCK_DATA || !API_BASE_URL) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      `${API_BASE_URL}/api/detail/${encodeURIComponent(regionId)}/${encodeURIComponent(category)}`,
      { headers: { Accept: 'application/json' }, signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as { success?: boolean; data?: HazardCardData };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function lookupMyLocation(
  lat: number,
  lng: number
): Promise<MyLocationLookupResult> {
  const localNearest = findNearestRegion(lat, lng);

  if (USE_MOCK_DATA || !API_BASE_URL) {
    return {
      regionId: localNearest.id,
      regionName: localNearest.name,
      magmaZones: [],
      usedLiveBackend: false,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      `${API_BASE_URL}/api/my-location?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
      { headers: { Accept: 'application/json' }, signal: controller.signal }
    );
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      nearestRegion?: { id: RegionId; name: string };
      magmaLocation?: {
        kab_kota?: string | null;
        ground_movement?: { unsur?: string } | null;
        earthquake?: { kelas?: string } | null;
        tsunami?: { unsur?: string } | null;
        volcano?: { namobj?: string; indga?: number } | null;
      } | null;
    };

    const zones: string[] = [];
    if (json.magmaLocation?.ground_movement?.unsur) {
      zones.push(`Gerakan tanah: ${json.magmaLocation.ground_movement.unsur}`);
    }
    if (json.magmaLocation?.earthquake?.kelas) {
      zones.push(json.magmaLocation.earthquake.kelas);
    }
    if (json.magmaLocation?.tsunami?.unsur) {
      zones.push(`KRB Tsunami: ${json.magmaLocation.tsunami.unsur}`);
    }
    if (json.magmaLocation?.volcano?.namobj) {
      zones.push(`KRB Gunung api: ${json.magmaLocation.volcano.namobj}`);
    }

    return {
      regionId: json.nearestRegion?.id ?? localNearest.id,
      regionName: json.nearestRegion?.name ?? localNearest.name,
      magmaDetectedArea: json.magmaLocation?.kab_kota ?? undefined,
      magmaZones: zones,
      usedLiveBackend: true,
    };
  } catch {
    return {
      regionId: localNearest.id,
      regionName: localNearest.name,
      magmaZones: [],
      usedLiveBackend: false,
    };
  }
}
