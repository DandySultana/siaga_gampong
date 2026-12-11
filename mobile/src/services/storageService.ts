import AsyncStorage from '@react-native-async-storage/async-storage';
import { RegionGeohazardSummary, RegionId, UserSettings } from '../types/geohazard';

const SETTINGS_KEY = 'siaga_gampong_settings_v2';
const CACHE_PREFIX = 'siaga_gampong_cache_v2_';

export const DEFAULT_SETTINGS: UserSettings = {
  selectedRegionId: null,
  enabledHazards: {
    earthquake: true,
    ground_movement: true,
    volcano: true,
  },
  voiceLanguage: 'id',
  voiceVolume: 80,
  quietHoursEnabled: true,
  quietHoursRange: '22.00 – 05.00 WIB',
  simulateOfflineMode: false,
};

export async function loadSettings(): Promise<UserSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      enabledHazards: {
        ...DEFAULT_SETTINGS.enabledHazards,
        ...(parsed.enabledHazards ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors on restricted environments
  }
}

export async function saveCachedSummary(summary: RegionGeohazardSummary): Promise<void> {
  try {
    await AsyncStorage.setItem(
      `${CACHE_PREFIX}${summary.regionId}`,
      JSON.stringify({
        cachedAtIso: new Date().toISOString(),
        summary,
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

export async function loadCachedSummary(
  regionId: RegionId
): Promise<{ summary: RegionGeohazardSummary; cachedAtIso: string } | null> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${regionId}`);
    if (!raw) return null;
    return JSON.parse(raw) as { summary: RegionGeohazardSummary; cachedAtIso: string };
  } catch {
    return null;
  }
}
