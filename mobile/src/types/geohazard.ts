export type RegionId = 'banda_aceh' | 'aceh_besar' | 'aceh_tengah' | 'bener_meriah';

export type HazardCategory = 'ground_movement' | 'volcano' | 'earthquake';

export type GuideTabKey = 'earthquake' | 'ground_movement' | 'volcano';

export type VoiceLanguage = 'id' | 'aceh' | 'gayo';

export type WidgetMood = 'calm' | 'info' | 'alert';

export type UserMode = 'reguler' | 'lansia';

export type AlertFilterMode = 'important' | 'all';

export type EmergencyBagKey =
  | 'water_food'
  | 'medicine'
  | 'flashlight'
  | 'documents'
  | 'clothes';

export interface FamilyContact {
  id: string;
  name: string;
  phone: string;
}

export interface LocalizedShortAction {
  id: string;
  aceh: string;
  gayo: string;
}

/**
 * Modular province -> regency/city configuration.
 * Adding another Indonesian province requires only registering a new ProvinceConfig
 * without changing core application logic.
 */
export interface ProvinceConfig {
  magmaProvinceId: string;
  name: string;
  regions: RegionInfo[];
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  shortName: string;
  magmaProvinceId: string;
  provinceName: string;
  magmaCityId: string;
  fcmTopic: string;
  latitude: number;
  longitude: number;
  defaultVoiceLanguage: VoiceLanguage;
  areaLabel: string;
  /** Ordered geological hazards relevant to this regency/city */
  relevantHazards: HazardCategory[];
  /** Human-readable tags shown in region picker */
  riskTags: string[];
  /** MAGMA volcano codes relevant to this regency/city */
  nearestVolcanoCodes: string[];
  /** Primary short preparedness prompt shown in the hero card */
  heroPrompt: string;
  /** Primary guide tab tailored to this region's dominant risk */
  primaryGuideTab: GuideTabKey;
  /** Regional BPBD emergency phone number */
  bpbdPhone: string;
  /** Default gampong/city evacuation assembly point (user-editable & saved offline) */
  defaultAssemblyPoint: string;
  /** Search keywords so residents can find their kabupaten/kota quickly */
  searchAliases: string[];
}

export interface HazardCardData {
  id: string;
  category: HazardCategory;
  categoryLabel: string;
  hasNewInfo: boolean;
  badgeText?: string;
  /** Official MAGMA volcano level 1..4 if category === 'volcano' */
  officialLevel?: 1 | 2 | 3 | 4;
  officialLevelLabel?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  /** Published timestamp string formatted in WIB */
  publishedAtDisplay: string;
  publishedAtIso: string;
  /** Official PVMBG recommendation or static BPBD/PVMBG guidance (never AI-generated) */
  actionSteps: string[];
  /** Concise 1-sentence spoken guidance read aloud during local-language voice alerts */
  shortActionVoice: LocalizedShortAction;
  actionStepsSource: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  /** Extra official MAGMA fields (e.g., KRB zone from /my-location, magnitude, depth) */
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
  /** True if cache age exceeds freshness threshold or offline mode is active */
  isStaleCache: boolean;
  widgetMood: WidgetMood;
  headlineItemCategory: HazardCategory;
  hazards: {
    ground_movement: HazardCardData;
    volcano: HazardCardData;
    earthquake: HazardCardData;
  };
  /** Complementary weather data from Open-Meteo — strictly separated from official MAGMA data */
  openMeteo: OpenMeteoSummary;
}

export interface UserSettings {
  hasCompletedOnboarding: boolean;
  userMode: UserMode;
  selectedRegionId: RegionId | null;
  enabledHazards: {
    earthquake: boolean;
    ground_movement: boolean;
    volcano: boolean;
  };
  alertFilterMode: AlertFilterMode;
  voiceLanguage: VoiceLanguage;
  voiceVolume: number; // 0 to 100
  quietHoursEnabled: boolean;
  quietHoursRange: string;
  overrideQuietForSiagaAwas: boolean;
  notificationsEnabled: boolean;
  backgroundAlertEnabled: boolean;
  widgetPinnedHint: boolean;
  simulateOfflineMode: boolean;
  familyContacts: FamilyContact[];
  safeMessage: string;
  assemblyPoints: Partial<Record<RegionId, string>>;
  bagChecklist: Record<EmergencyBagKey, boolean>;
}
