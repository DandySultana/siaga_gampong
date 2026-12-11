import { env } from '../config/env';
import { getRegionById } from '../config/regions';
import { FALLBACK_REGION_SUMMARIES } from '../data/fallbackSummaries';
import {
  HazardCardData,
  MagmaMyLocationResponse,
  RegionGeohazardSummary,
  RegionId,
} from '../types/geohazard';
import {
  magmaClient,
  MagmaEarthquakeItem,
  MagmaGroundMovementItem,
  MagmaVarItem,
} from './magmaClient';
import { fetchOpenMeteoForCoordinates } from './openMeteoClient';

const LEVEL_LABELS: Record<number, string> = {
  1: 'Level I (Normal)',
  2: 'Level II (Waspada)',
  3: 'Level III (Siaga)',
  4: 'Level IV (Awas)',
};

function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&deg;/g, '°')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitRecommendationToSteps(rawRecommendation?: string | null, fallbackSteps: string[] = []): string[] {
  const clean = stripHtml(rawRecommendation);
  if (!clean) return fallbackSteps;
  const numbered = clean
    .split(/(?:^|\s)(?:\d+\.)\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  if (numbered.length >= 1) {
    return numbered.slice(0, 4);
  }
  return [clean];
}

function formatWibNow(): { display: string; iso: string } {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(now);
  return {
    display: `${formatted} WIB`,
    iso: now.toISOString(),
  };
}

function formatMagmaDateToWib(rawDate?: string): string {
  if (!rawDate) return formatWibNow().display;
  const parsed = new Date(rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T') + '+07:00');
  if (Number.isNaN(parsed.getTime())) {
    return `${rawDate} WIB`;
  }
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(parsed);
  return `${formatted} WIB`;
}

function enrichFromPublicMyLocation(
  base: RegionGeohazardSummary,
  myLoc: MagmaMyLocationResponse | null
): RegionGeohazardSummary {
  if (!myLoc?.success || !myLoc.data) return base;

  const d = myLoc.data;
  const clone: RegionGeohazardSummary = JSON.parse(JSON.stringify(base));

  // Enrich Ground Movement card with official PVMBG KRB polygon zone (verbatim, no reinterpretation)
  if (d.ground_movement?.unsur) {
    const gmMeta = [
      { label: 'Zona Kerentanan (MAGMA)', value: d.ground_movement.unsur },
      { label: 'Wilayah Peta', value: d.ground_movement.wilayah || clone.regionName },
    ];
    clone.hazards.ground_movement.officialMetadata = gmMeta;
    if (d.ground_movement.keterangan) {
      clone.hazards.ground_movement.fullDescription =
        `${d.ground_movement.keterangan} (Sumber peta zona: MAGMA Indonesia, PVMBG).`;
    }
  }

  // Enrich Earthquake/Tsunami card with official PVMBG KRB earthquake & tsunami polygons
  const eqMeta: { label: string; value: string }[] = [];
  if (d.earthquake?.kelas) {
    eqMeta.push({ label: 'KRB Gempa (MAGMA)', value: d.earthquake.kelas });
  }
  if (d.tsunami?.unsur) {
    eqMeta.push({
      label: 'KRB Tsunami (MAGMA)',
      value: `${d.tsunami.unsur}${d.tsunami.tahun ? ` (${d.tsunami.tahun})` : ''}`,
    });
  }
  if (eqMeta.length > 0) {
    clone.hazards.earthquake.officialMetadata = eqMeta;
  }

  // Per Postman docs: if volcano_advisory exists, show its official remark verbatim and NEVER present as KRB level
  if (d.volcano_advisory?.remark) {
    clone.hazards.volcano.officialMetadata = [
      ...(clone.hazards.volcano.officialMetadata ?? []),
      { label: 'Catatan Pemodelan PVMBG', value: d.volcano_advisory.remark },
    ];
  }

  return clone;
}

function applyLiveVolcanoVar(
  card: HazardCardData,
  varItem: MagmaVarItem | undefined
): HazardCardData {
  if (!varItem) return card;
  const levelNum = Math.min(4, Math.max(1, Number(varItem.gunung_api.status) || 1)) as 1 | 2 | 3 | 4;
  const levelLabel = LEVEL_LABELS[levelNum] || `Level ${levelNum}`;
  const visualDesc = stripHtml(varItem.laporan_terakhir.visual?.deskripsi);
  const officialSteps = splitRecommendationToSteps(
    varItem.laporan_terakhir.rekomendasi,
    card.actionSteps
  );

  return {
    ...card,
    id: `var-${varItem.gunung_api.code}-${varItem.laporan_terakhir.noticenumber}`,
    hasNewInfo: levelNum >= 2,
    badgeText: levelNum >= 2 ? levelLabel : undefined,
    officialLevel: levelNum,
    officialLevelLabel: levelLabel,
    title: `Gunung ${varItem.gunung_api.nama} — ${levelLabel}`,
    shortDescription: visualDesc ? visualDesc.slice(0, 150) + (visualDesc.length > 150 ? '…' : '') : card.shortDescription,
    fullDescription: [varItem.gunung_api.deskripsi, visualDesc].filter(Boolean).join(' '),
    publishedAtDisplay: formatMagmaDateToWib(varItem.laporan_terakhir.tanggal),
    publishedAtIso: varItem.laporan_terakhir.tanggal,
    actionSteps: officialSteps,
    actionStepsSource: `Rekomendasi resmi PVMBG (VAR ${varItem.laporan_terakhir.noticenumber})`,
    latitude: varItem.gunung_api.koordinat.latitude || card.latitude,
    longitude: varItem.gunung_api.koordinat.longitude || card.longitude,
    officialMetadata: [
      { label: 'Tingkat Aktivitas Resmi', value: levelLabel },
      { label: 'Ketinggian Puncak', value: `${varItem.gunung_api.elevation} mdpl` },
    ],
  };
}

function isRecentIsoOrWib(rawDate?: string, withinDays = 7): boolean {
  if (!rawDate) return false;
  const parsed = new Date(rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T') + '+07:00');
  if (Number.isNaN(parsed.getTime())) return false;
  return Date.now() - parsed.getTime() <= withinDays * 24 * 60 * 60 * 1000;
}

function applyLiveGroundMovement(
  card: HazardCardData,
  gmItem: MagmaGroundMovementItem | undefined
): HazardCardData {
  if (!gmItem) return card;
  const cleanDesc = stripHtml(gmItem.deskripsi);
  const officialSteps = splitRecommendationToSteps(gmItem.rekomendasi, card.actionSteps);
  const recent = isRecentIsoOrWib(gmItem.local_datetime || gmItem.updated_at, 14);

  return {
    ...card,
    id: `gm-${gmItem.id}`,
    hasNewInfo: recent,
    badgeText: recent ? 'Informasi baru' : 'Laporan terakhir',
    title: gmItem.judul,
    shortDescription: cleanDesc || card.shortDescription,
    fullDescription: cleanDesc || card.fullDescription,
    publishedAtDisplay: formatMagmaDateToWib(gmItem.local_datetime || gmItem.updated_at),
    publishedAtIso: gmItem.iso_datetime || card.publishedAtIso,
    actionSteps: officialSteps,
    actionStepsSource: gmItem.rekomendasi
      ? 'Rekomendasi resmi PVMBG (Tanggapan Gerakan Tanah)'
      : 'Panduan resmi mitigasi PVMBG & BPBD (evaluasi lapangan berlangsung)',
    locationLabel: [gmItem.kecamatan, gmItem.kabupaten_kota].filter(Boolean).join(', ') || card.locationLabel,
    latitude: gmItem.latitude || card.latitude,
    longitude: gmItem.longitude || card.longitude,
  };
}

function applyLiveEarthquake(
  card: HazardCardData,
  eqItem: MagmaEarthquakeItem | undefined
): HazardCardData {
  if (!eqItem) return card;
  const cleanDesc = stripHtml(eqItem.deskripsi);
  const officialSteps = splitRecommendationToSteps(eqItem.rekomendasi, card.actionSteps);
  const recent = isRecentIsoOrWib(eqItem.local_datetime, 7);

  return {
    ...card,
    id: `eq-${eqItem.id}`,
    hasNewInfo: recent,
    badgeText: eqItem.berpotensi_tsunami
      ? 'Potensi Tsunami'
      : recent
        ? 'Kajian baru'
        : 'Kajian terakhir Aceh',
    title: `${eqItem.judul}${eqItem.magnitude ? ` (M ${eqItem.magnitude})` : ''}`,
    shortDescription: cleanDesc.slice(0, 160) + (cleanDesc.length > 160 ? '…' : ''),
    fullDescription: cleanDesc || card.fullDescription,
    publishedAtDisplay: formatMagmaDateToWib(eqItem.local_datetime),
    publishedAtIso: eqItem.local_datetime || card.publishedAtIso,
    actionSteps: officialSteps,
    actionStepsSource: 'Rekomendasi resmi PVMBG (Kajian Gempa Bumi)',
    locationLabel: eqItem.kota_terdekat || eqItem.lokasi || card.locationLabel,
    latitude: eqItem.latitude || card.latitude,
    longitude: eqItem.longitude || card.longitude,
    officialMetadata: [
      { label: 'Magnitudo', value: eqItem.magnitude ? `${eqItem.magnitude} SR` : '-' },
      { label: 'Kedalaman', value: eqItem.kedalaman ? `${eqItem.kedalaman} km` : '-' },
      { label: 'Potensi Tsunami', value: eqItem.berpotensi_tsunami ? 'Ya (Ikuti arahan resmi)' : 'Tidak berpotensi tsunami' },
    ],
  };
}

/**
 * Builds the official, region-filtered geohazard summary for a kabupaten/kota.
 * - Always passes MAGMA data verbatim without altering or reinterpreting official status.
 * - Always attaches official attribution ("MAGMA Indonesia, PVMBG"), timestamp, and disclaimer.
 * - Keeps Open-Meteo complementary rainfall strictly isolated from MAGMA fields.
 */
export async function buildRegionSummary(regionId: RegionId): Promise<RegionGeohazardSummary> {
  const region = getRegionById(regionId);
  if (!region) {
    throw new Error(`Unknown region: ${regionId}`);
  }

  const base = JSON.parse(JSON.stringify(FALLBACK_REGION_SUMMARIES[regionId])) as RegionGeohazardSummary;

  const [openMeteo, myLocation] = await Promise.all([
    fetchOpenMeteoForCoordinates(region.id, region.latitude, region.longitude),
    magmaClient.getMyLocation(region.latitude, region.longitude),
  ]);

  let summary = enrichFromPublicMyLocation(base, myLocation);
  summary.openMeteo = openMeteo;

  // When official MAGMA API v2 credentials are provided, replace cards with live MAGMA v2 reports
  if (env.hasRealMagmaCredentials) {
    const [varRes, volListRes, venRes, gmRes, eqRes] = await Promise.all([
      magmaClient.getVolcanoVarListWithMeta(),
      magmaClient.getVolcanoListWithMeta(),
      magmaClient.getLatestVolcanoEruptionsWithMeta(),
      magmaClient.getGroundMovementByCityWithMeta(region.magmaProvinceId, region.magmaCityId),
      magmaClient.getEarthquakesBySearchWithMeta(region.provinceName),
    ]);

    const allMeta = [varRes, volListRes, venRes, gmRes, eqRes];
    const anyLiveSucceeded = allMeta.some((m) => m.data !== null && !m.isStale);
    const anyStaleUsed = allMeta.some((m) => m.isStale);
    const cachedTimestamps = allMeta
      .map((m) => m.fetchedAtIso)
      .filter((t): t is string => Boolean(t))
      .sort();

    const varList = varRes.data;
    const volList = volListRes.data;
    const matchedVar = varList?.find((v) =>
      region.nearestVolcanoCodes.includes(v.gunung_api.code.toUpperCase())
    );
    const matchedVolList = volList?.find((v) =>
      region.nearestVolcanoCodes.includes(v.ga_code.toUpperCase())
    );
    const matchedVen = venRes.data?.data?.find((e) =>
      region.nearestVolcanoCodes.includes(e.code_ga.toUpperCase())
    );
    const latestGm = gmRes.data?.data?.[0];
    const latestEq = eqRes.data?.data?.find((e) => {
      const hay = `${e.judul} ${e.lokasi ?? ''} ${e.kota_terdekat ?? ''}`.toLowerCase();
      return region.searchKeywords.some((kw) => hay.includes(kw));
    });

    // Strict accuracy rule (Lampiran Bagian 8 angka 2 & 6):
    // Never leak placeholder volcano/earthquake/ground-movement status as live_magma_v2.
    if (matchedVar) {
      summary.hazards.volcano = applyLiveVolcanoVar(summary.hazards.volcano, matchedVar);
    } else if (matchedVolList) {
      const levelNum = Math.min(4, Math.max(1, Number(matchedVolList.ga_status) || 1)) as 1 | 2 | 3 | 4;
      const levelLabel = LEVEL_LABELS[levelNum] || `Level ${levelNum}`;
      summary.hazards.volcano = {
        ...summary.hazards.volcano,
        id: `vol-list-${matchedVolList.ga_code}-${levelNum}`,
        hasNewInfo: levelNum >= 2,
        badgeText: levelNum >= 2 ? levelLabel : undefined,
        officialLevel: levelNum,
        officialLevelLabel: levelLabel,
        title: `Gunung ${matchedVolList.ga_nama_gapi} — ${levelLabel}`,
        shortDescription: `Status tingkat aktivitas resmi dari daftar gunung api MAGMA Indonesia: ${levelLabel}.`,
        fullDescription: `Gunung ${matchedVolList.ga_nama_gapi} (${matchedVolList.ga_elev_gapi} mdpl, ${matchedVolList.ga_kab_gapi}, ${matchedVolList.ga_prov_gapi}) berada pada status resmi ${levelLabel} menurut MAGMA Indonesia, PVMBG.`,
        publishedAtDisplay: formatMagmaDateToWib(matchedVolList.since?.date),
        publishedAtIso: matchedVolList.since?.date || summary.updatedAtIso,
        latitude: matchedVolList.ga_lat_gapi || summary.hazards.volcano.latitude,
        longitude: matchedVolList.ga_lon_gapi || summary.hazards.volcano.longitude,
        officialMetadata: [
          { label: 'Tingkat Aktivitas Resmi', value: levelLabel },
          { label: 'Ketinggian Puncak', value: `${matchedVolList.ga_elev_gapi} mdpl` },
        ],
      };
    } else if (varList !== null || volList !== null) {
      summary.hazards.volcano = {
        ...summary.hazards.volcano,
        id: `vol-live-none-${region.magmaCityId}`,
        hasNewInfo: false,
        badgeText: undefined,
        officialLevel: undefined,
        officialLevelLabel: undefined,
        title: 'Belum ada pembaruan status gunung api',
        shortDescription: `Belum ditemukan laporan aktivitas gunung api terbaru untuk ${region.name} dari MAGMA Indonesia.`,
        fullDescription: `Saat ini belum ditemukan pembaruan laporan aktivitas gunung api (VAR) untuk wilayah ${region.name} pada data resmi MAGMA Indonesia, PVMBG.`,
        publishedAtDisplay: cachedTimestamps[0] ? formatMagmaDateToWib(cachedTimestamps[0]) : formatWibNow().display,
        publishedAtIso: cachedTimestamps[0] ?? formatWibNow().iso,
      };
    }

    if (matchedVen) {
      const venDesc = stripHtml(matchedVen.deskripsi?.visual);
      summary.hazards.volcano = {
        ...summary.hazards.volcano,
        id: `ven-${matchedVen.id}`,
        hasNewInfo: true,
        badgeText: 'Informasi letusan',
        title: `Erupsi G. ${matchedVen.nama_gunung_api} — ${matchedVen.tingkat_aktivitas || summary.hazards.volcano.officialLevelLabel || ''}`.trim(),
        shortDescription: venDesc ? venDesc.slice(0, 150) + (venDesc.length > 150 ? '…' : '') : summary.hazards.volcano.shortDescription,
        fullDescription: venDesc || summary.hazards.volcano.fullDescription,
        publishedAtDisplay: formatMagmaDateToWib(matchedVen.local_datetime),
        actionSteps: splitRecommendationToSteps(
          matchedVen.rekomendasi,
          summary.hazards.volcano.actionSteps
        ),
        actionStepsSource: 'Rekomendasi resmi PVMBG (Volcano Eruption Notice)',
      };
    }

    if (latestGm) {
      // Fetch full ground movement detail to get complete official PVMBG description & recommendation
      const gmDetail = await magmaClient.getGroundMovementById(latestGm.id);
      const enrichedGm: MagmaGroundMovementItem = {
        ...latestGm,
        deskripsi: gmDetail?.data?.laporan?.deskripsi || latestGm.deskripsi,
        rekomendasi:
          gmDetail?.data?.rekomendasi && gmDetail.data.rekomendasi.length > 0
            ? gmDetail.data.rekomendasi.join(' ')
            : latestGm.rekomendasi,
      };
      summary.hazards.ground_movement = applyLiveGroundMovement(
        summary.hazards.ground_movement,
        enrichedGm
      );
    } else if (gmRes.data !== null) {
      // Strict accuracy rule (Lampiran Bagian 8): never show placeholder "Informasi baru"
      // when live MAGMA API v2 reports no active ground-movement response for this regency.
      const zoneLabel = myLocation?.data?.ground_movement?.unsur;
      summary.hazards.ground_movement = {
        ...summary.hazards.ground_movement,
        id: `gm-live-none-${region.magmaCityId}`,
        hasNewInfo: false,
        badgeText: zoneLabel ? `Zona ${zoneLabel}` : undefined,
        title: zoneLabel
          ? `Belum ada laporan baru — Zona kerentanan ${zoneLabel}`
          : 'Tidak ada laporan gerakan tanah terbaru',
        shortDescription: zoneLabel
          ? `Belum ada laporan tanggapan kejadian baru di ${region.name}. Berdasarkan peta PVMBG, titik pantau berada pada zona kerentanan gerakan tanah ${zoneLabel}.`
          : `Belum ada laporan tanggapan kejadian gerakan tanah terbaru untuk ${region.name} pada data resmi MAGMA.`,
        publishedAtDisplay: gmRes.fetchedAtIso ? formatMagmaDateToWib(gmRes.fetchedAtIso) : formatWibNow().display,
        publishedAtIso: gmRes.fetchedAtIso ?? formatWibNow().iso,
      };
    }

    if (latestEq) {
      summary.hazards.earthquake = applyLiveEarthquake(summary.hazards.earthquake, latestEq);
    } else if (eqRes.data !== null) {
      summary.hazards.earthquake = {
        ...summary.hazards.earthquake,
        id: `eq-live-none-${region.magmaCityId}`,
        hasNewInfo: false,
        badgeText: undefined,
        title: 'Tidak ada laporan kajian gempa terbaru',
        shortDescription: `Belum terdapat laporan kajian gempa bumi/tsunami terbaru untuk ${region.name} pada data resmi MAGMA Indonesia.`,
        fullDescription: `Belum terdapat laporan kajian gempa bumi maupun potensi tsunami terbaru yang mencakup wilayah ${region.name} pada data resmi MAGMA Indonesia, PVMBG.`,
        publishedAtDisplay: eqRes.fetchedAtIso ? formatMagmaDateToWib(eqRes.fetchedAtIso) : formatWibNow().display,
        publishedAtIso: eqRes.fetchedAtIso ?? formatWibNow().iso,
      };
    }

    // Strict stale-cache rule (Lampiran Bagian 8 angka 4):
    // Only stamp current time when live data actually succeeded; otherwise preserve cached timestamp and flag isStaleCache.
    if (anyLiveSucceeded && !anyStaleUsed) {
      const nowWib = formatWibNow();
      summary.updatedAtDisplay = nowWib.display;
      summary.updatedAtIso = nowWib.iso;
      summary.isStaleCache = false;
      summary.isOfflineCache = false;
      summary.dataMode = 'live_magma_v2';
    } else if (anyStaleUsed && cachedTimestamps.length > 0) {
      const staleIso = cachedTimestamps[0];
      summary.updatedAtDisplay = formatMagmaDateToWib(staleIso);
      summary.updatedAtIso = staleIso;
      summary.isStaleCache = true;
      summary.isOfflineCache = false;
      summary.dataMode = 'live_magma_v2';
    } else {
      // Upstream MAGMA unreachable and no cache exists yet — mark stale so client never displays baseline as live
      summary.isStaleCache = true;
      summary.isOfflineCache = true;
      summary.dataMode = 'live_public_geospatial_plus_placeholder';
    }
  } else {
    // Without MAGMA v2 credentials, keep baseline timestamps honest (never claim current live MAGMA v2 refresh)
    summary.isStaleCache = true;
    summary.isOfflineCache = false;
    summary.dataMode = 'live_public_geospatial_plus_placeholder';
  }

  // Pick highest-priority relevant headline for widget & voice alert
  const activeCategory =
    region.relevantHazards.find((cat) => summary.hazards[cat].hasNewInfo) ??
    region.relevantHazards[0] ??
    'ground_movement';

  summary.headlineItemCategory = activeCategory;
  const volLevel = summary.hazards.volcano.officialLevel ?? 1;
  summary.widgetMood =
    volLevel >= 3
      ? 'alert'
      : summary.hazards[activeCategory].hasNewInfo || volLevel === 2
        ? 'info'
        : 'calm';

  return summary;
}
