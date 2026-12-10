import { env } from '../config/env';
import { OpenMeteoSummary } from '../types/geohazard';
import { cacheStore } from './cacheStore';

function formatWibTime(date: Date): string {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  });
  return `${formatter.format(date)} WIB`;
}

function wmoCodeToIndonesian(code: number): string {
  if (code === 0) return 'Cerah';
  if (code >= 1 && code <= 3) return 'Berawan';
  if (code === 45 || code === 48) return 'Berkabut';
  if (code >= 51 && code <= 57) return 'Gerimis';
  if (code === 61 || code === 80) return 'Hujan ringan';
  if (code === 63 || code === 81) return 'Hujan sedang';
  if (code === 65 || code === 82) return 'Hujan lebat';
  if (code >= 95) return 'Hujan disertai petir';
  return 'Berawan';
}

const FALLBACK_WEATHER: OpenMeteoSummary = {
  conditionLabel: 'Berawan',
  precipitationMmPerHour: 0,
  temperatureC: 26,
  updatedAtDisplay: formatWibTime(new Date()),
  sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
};

/**
 * Fetches complementary current weather & rainfall from Open-Meteo (CC-BY 4.0).
 * Strictly separated from official MAGMA geohazard status.
 */
export async function fetchOpenMeteoForCoordinates(
  regionId: string,
  latitude: number,
  longitude: number
): Promise<OpenMeteoSummary> {
  const cacheKey = `open_meteo_${regionId}`;
  const cached = cacheStore.get<OpenMeteoSummary>(cacheKey, env.CACHE_TTL_SECONDS);
  if (cached && !cached.isStale) {
    return cached.value;
  }

  if (!env.ENABLE_OPEN_METEO_LIVE) {
    return cached?.value ?? FALLBACK_WEATHER;
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}` +
      `&longitude=${encodeURIComponent(longitude)}` +
      `&current=temperature_2m,precipitation,weather_code&timezone=Asia%2FJakarta`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        precipitation?: number;
        weather_code?: number;
      };
    };

    const temp = Math.round(json.current?.temperature_2m ?? 26);
    const precip = Number((json.current?.precipitation ?? 0).toFixed(1));
    const code = json.current?.weather_code ?? 2;

    const summary: OpenMeteoSummary = {
      conditionLabel: wmoCodeToIndonesian(code),
      precipitationMmPerHour: precip,
      temperatureC: temp,
      updatedAtDisplay: formatWibTime(new Date()),
      sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
    };

    cacheStore.set(cacheKey, summary);
    return summary;
  } catch {
    return cached?.value ?? FALLBACK_WEATHER;
  }
}
