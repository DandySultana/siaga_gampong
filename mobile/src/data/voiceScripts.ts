import { HazardCardData, RegionGeohazardSummary, VoiceLanguage } from '../types/geohazard';

/**
 * Null-safe accessor for short localized spoken action guidance.
 * Prevents crashes if older cached data or partial backend payloads lack shortActionVoice.
 */
export function getShortActionText(
  hazard: HazardCardData | undefined | null,
  language: VoiceLanguage
): string {
  const localized = hazard?.shortActionVoice?.[language];
  if (localized && localized.trim().length > 0) {
    return localized.trim();
  }
  const fallbackStep = hazard?.actionSteps?.[0];
  if (fallbackStep && fallbackStep.trim().length > 0) {
    return fallbackStep.trim();
  }
  if (language === 'aceh') {
    return 'Beu meujaga-jaga dan ikôt arahan resmi nibak BPBD setempat.';
  }
  if (language === 'gayo') {
    return 'Tetap waspada den turuti arahan resmi ari BPBD setempat.';
  }
  return 'Harap tetap waspada dan ikuti arahan resmi BPBD setempat.';
}

/**
 * Deterministic voice notification & summary templates in Bahasa Indonesia, Bahasa Aceh, and Bahasa Gayo.
 * STRICT RULE COMPLIANCE:
 * - Zero AI generation at runtime (no invented status or advice).
 * - Delivers official MAGMA information + concise official action guidance so residents
 *   can understand what happened and what to do WITHOUT needing to open the app.
 * - Always includes source ("MAGMA Indonesia, PVMBG"), timestamp, and non-official disclaimer.
 */
export function buildSummaryVoiceScript(
  summary: RegionGeohazardSummary,
  language: VoiceLanguage
): string {
  const headline =
    summary.hazards?.[summary.headlineItemCategory] ??
    summary.hazards?.ground_movement ??
    summary.hazards?.volcano ??
    summary.hazards?.earthquake;
  const shortAction = getShortActionText(headline, language);
  const title = headline?.title ?? 'Informasi geologi terkini';
  const shortDesc = headline?.shortDescription ?? '';
  const isStaleOrOffline = summary.isOfflineCache || summary.isStaleCache;
  const offlineNote = isStaleOrOffline
    ? language === 'aceh'
      ? 'Catatan: nyoe data teusimpan offline, kon data barô.'
      : language === 'gayo'
        ? 'Catatan: ini data tersimpan offline, nume data terbaru.'
        : 'Catatan: ini data tersimpan offline, bukan data terkini.'
    : '';

  if (language === 'aceh') {
    return [
      `Assalamualaikum wareh di ${summary.regionName}.`,
      `Nyoe haba dari MAGMA Indonesia, PVMBG, geupeubarô bak ${summary.updatedAtDisplay}.`,
      offlineNote,
      `${title}.`,
      `Tindakan sigra: ${shortAction}`,
      `Aplikasi nyoe kon kanal peuringatan resmi PVMBG.`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  if (language === 'gayo') {
    return [
      `Assalamualaikum sudere i ${summary.regionName}.`,
      `Ini keber ari MAGMA Indonesia, PVMBG, iperbaharui waktu ${summary.updatedAtDisplay}.`,
      offlineNote,
      `${title}.`,
      `Langkah singkat: ${shortAction}`,
      `Aplikasi ini nume kanal peringatan resmi PVMBG.`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  return [
    `Informasi kebencanaan geologi untuk ${summary.regionName}.`,
    `Sumber: MAGMA Indonesia, PVMBG, diperbarui ${summary.updatedAtDisplay}.`,
    offlineNote,
    `${title}. ${shortDesc}`,
    `Panduan singkat: ${shortAction}`,
    `Aplikasi ini bukan kanal peringatan resmi PVMBG.`,
  ]
    .filter(Boolean)
    .join(' ');
}

export function buildDetailVoiceScript(
  regionName: string,
  hazard: HazardCardData,
  language: VoiceLanguage
): string {
  const shortAction = getShortActionText(hazard, language);

  if (language === 'aceh') {
    return [
      `Haba rinci ${hazard.categoryLabel} di ${regionName}, sumber MAGMA Indonesia, PVMBG, bak ${hazard.publishedAtDisplay}.`,
      `${hazard.title}.`,
      `Tindakan sigra: ${shortAction}`,
      `Aplikasi nyoe kon kanal peuringatan resmi PVMBG.`,
    ].join(' ');
  }

  if (language === 'gayo') {
    return [
      `Keber lengkap ${hazard.categoryLabel} i ${regionName}, sumber MAGMA Indonesia, PVMBG, waktu ${hazard.publishedAtDisplay}.`,
      `${hazard.title}.`,
      `Langkah singkat: ${shortAction}`,
      `Aplikasi ini nume kanal peringatan resmi PVMBG.`,
    ].join(' ');
  }

  return [
    `Detail informasi ${hazard.categoryLabel} untuk ${regionName}.`,
    `Sumber: MAGMA Indonesia, PVMBG, waktu ${hazard.publishedAtDisplay}.`,
    `${hazard.title}. ${hazard.fullDescription}`,
    `Panduan singkat: ${shortAction}`,
    `Aplikasi ini bukan kanal peringatan resmi PVMBG.`,
  ].join(' ');
}

export function buildTestVoiceScript(regionName: string, language: VoiceLanguage): string {
  if (language === 'aceh') {
    return `Peujôk su Bahasa Aceh aktif untuk ${regionName}. Sumber: MAGMA Indonesia, PVMBG. Beu meujaga-jaga dan ikôt arahan resmi BPBD. Aplikasi nyoe kon kanal peuringatan resmi PVMBG.`;
  }
  if (language === 'gayo') {
    return `Uji ling Bahasa Gayo aktif kin ${regionName}. Sumber: MAGMA Indonesia, PVMBG. Tetap waspada den turuti arahan resmi BPBD. Aplikasi ini nume kanal peringatan resmi PVMBG.`;
  }
  return `Uji suara Bahasa Indonesia aktif untuk ${regionName}. Sumber: MAGMA Indonesia, PVMBG. Harap waspada dan ikuti arahan resmi BPBD. Aplikasi ini bukan kanal peringatan resmi PVMBG.`;
}

export function getVoiceLanguageLabel(language: VoiceLanguage): string {
  switch (language) {
    case 'aceh':
      return 'Aceh';
    case 'gayo':
      return 'Gayo';
    default:
      return 'Indonesia';
  }
}
