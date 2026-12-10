export type RegionId = 'banda_aceh' | 'aceh_besar' | 'aceh_tengah' | 'bener_meriah';

export type HazardCategory = 'ground_movement' | 'volcano' | 'earthquake';

export type VoiceLanguage = 'id' | 'aceh' | 'gayo';

export type WidgetMood = 'calm' | 'info' | 'alert';

export interface LocalizedShortAction {
  id: string;
  aceh: string;
  gayo: string;
}

export interface ProvinceConfig {
  magmaProvinceId: string;
  name: string;
  regions: RegionInfo[];
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  magmaProvinceId: string;
  provinceName: string;
  magmaCityId: string;
  fcmTopic: string;
  latitude: number;
  longitude: number;
  defaultVoiceLanguage: VoiceLanguage;
  areaLabel: string;
  relevantHazards: HazardCategory[];
  riskTags: string[];
  nearestVolcanoCodes: string[];
  searchKeywords: string[];
}

export interface HazardCardData {
  id: string;
  category: HazardCategory;
  categoryLabel: string;
  hasNewInfo: boolean;
  badgeText?: string;
  officialLevel?: 1 | 2 | 3 | 4;
  officialLevelLabel?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  publishedAtDisplay: string;
  publishedAtIso: string;
  actionSteps: string[];
  shortActionVoice: LocalizedShortAction;
  actionStepsSource: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  officialMetadata?: {
    label: string;
    value: string;
  }[];
}

export interface OpenMeteoSummary {
  conditionLabel: string;
  precipitationMmPerHour: number;
  temperatureC: number;
  updatedAtDisplay: string;
  sourceLabel: string;
}

export interface RegionGeohazardSummary {
  regionId: RegionId;
  regionName: string;
  updatedAtDisplay: string;
  updatedAtIso: string;
  sourceAttribution: 'MAGMA Indonesia, PVMBG';
  disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.';
  isOfflineCache: boolean;
  isStaleCache: boolean;
  dataMode: 'live_magma_v2' | 'live_public_geospatial_plus_placeholder';
  widgetMood: WidgetMood;
  headlineItemCategory: HazardCategory;
  hazards: {
    ground_movement: HazardCardData;
    volcano: HazardCardData;
    earthquake: HazardCardData;
  };
  openMeteo: OpenMeteoSummary;
}

/** Shape returned by MAGMA public /api/public/geohazard/my-location */
export interface MagmaMyLocationResponse {
  success: boolean;
  data: {
    provinsi?: string | null;
    kab_kota?: string | null;
    volcano?: {
      namobj?: string;
      remark?: string;
      indga?: number;
    } | null;
    volcano_advisory?: {
      namobj?: string;
      remark?: string;
      indga?: number;
    } | null;
    ground_movement?: {
      unsur?: string;
      keterangan?: string;
      wilayah?: string;
      zona?: string;
    } | null;
    earthquake?: {
      kelas?: string;
      namobj?: string;
    } | null;
    tsunami?: {
      unsur?: string;
      wilayah?: string;
      tahun?: string | number;
    } | null;
  };
}
