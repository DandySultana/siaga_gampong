import { ProvinceConfig, RegionId, RegionInfo } from '../types/geohazard';

/**
 * Modular province -> regency/city configuration.
 * Starts with Provinsi Aceh (MAGMA province_id = "11") and can be extended
 * to any Indonesian province without changing core polling or API logic.
 */
export const PROVINCE_REGISTRY: ProvinceConfig[] = [
  {
    magmaProvinceId: '11',
    name: 'Aceh',
    regions: [
      {
        id: 'banda_aceh',
        name: 'Kota Banda Aceh',
        magmaProvinceId: '11',
        provinceName: 'Aceh',
        magmaCityId: '1171',
        fcmTopic: 'siaga_gampong_11_1171',
        latitude: 5.5483,
        longitude: 95.3238,
        defaultVoiceLanguage: 'aceh',
        areaLabel: 'Wilayah pesisir & pusat kota',
        relevantHazards: ['earthquake', 'volcano'],
        riskTags: ['Gempa & Tsunami', 'Gunung api terdekat'],
        nearestVolcanoCodes: ['SEU'],
        searchKeywords: ['banda aceh', 'aceh'],
      },
      {
        id: 'aceh_besar',
        name: 'Aceh Besar',
        magmaProvinceId: '11',
        provinceName: 'Aceh',
        magmaCityId: '1108',
        fcmTopic: 'siaga_gampong_11_1108',
        latitude: 5.3829,
        longitude: 95.4778,
        defaultVoiceLanguage: 'aceh',
        areaLabel: 'Pesisir & lereng Seulawah',
        relevantHazards: ['earthquake', 'volcano', 'ground_movement'],
        riskTags: ['Gempa & Tsunami', 'Gunung api', 'Gerakan tanah'],
        nearestVolcanoCodes: ['SEU'],
        searchKeywords: ['aceh besar', 'seulawah', 'jantho', 'aceh'],
      },
      {
        id: 'aceh_tengah',
        name: 'Aceh Tengah',
        magmaProvinceId: '11',
        provinceName: 'Aceh',
        magmaCityId: '1106',
        fcmTopic: 'siaga_gampong_11_1106',
        latitude: 4.6275,
        longitude: 96.8472,
        defaultVoiceLanguage: 'gayo',
        areaLabel: 'Dataran Tinggi Gayo & Takengon',
        relevantHazards: ['ground_movement', 'volcano', 'earthquake'],
        riskTags: ['Gerakan tanah', 'Gunung api', 'Gempa bumi'],
        nearestVolcanoCodes: ['TEL'],
        searchKeywords: ['aceh tengah', 'takengon', 'gayo', 'aceh'],
      },
      {
        id: 'bener_meriah',
        name: 'Bener Meriah',
        magmaProvinceId: '11',
        provinceName: 'Aceh',
        magmaCityId: '1117',
        fcmTopic: 'siaga_gampong_11_1117',
        latitude: 4.7568,
        longitude: 96.8712,
        defaultVoiceLanguage: 'gayo',
        areaLabel: 'Dataran Tinggi Gayo & lereng Burni Telong',
        relevantHazards: ['ground_movement', 'volcano', 'earthquake'],
        riskTags: ['Gerakan tanah', 'Gunung api', 'Gempa bumi'],
        nearestVolcanoCodes: ['TEL'],
        searchKeywords: ['bener meriah', 'burni telong', 'redelong', 'aceh'],
      },
    ],
  },
];

export const ALL_REGIONS: RegionInfo[] = PROVINCE_REGISTRY.flatMap((p) => p.regions);

export function getRegionById(id: string): RegionInfo | undefined {
  return ALL_REGIONS.find((r) => r.id === id);
}

export function findNearestRegion(lat: number, lng: number): RegionInfo {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let closest = ALL_REGIONS[3];
  let minDistance = Number.POSITIVE_INFINITY;

  for (const region of ALL_REGIONS) {
    const dLat = toRad(region.latitude - lat);
    const dLon = toRad(region.longitude - lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat)) *
        Math.cos(toRad(region.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distKm = 6371 * c;
    if (distKm < minDistance) {
      minDistance = distKm;
      closest = region;
    }
  }
  return closest;
}

export const REGION_IDS = ALL_REGIONS.map((r) => r.id) as [RegionId, ...RegionId[]];
