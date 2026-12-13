import { ProvinceConfig, RegionId, RegionInfo } from '../types/geohazard';

/**
 * Modular province-based registry.
 * Starts with Provinsi Aceh (MAGMA province_id = "11") and can be extended
 * to other provinces across Indonesia simply by appending new ProvinceConfig entries.
 */
export const PROVINCE_REGISTRY: ProvinceConfig[] = [
  {
    magmaProvinceId: '11',
    name: 'Aceh',
    regions: [
      {
        id: 'banda_aceh',
        name: 'Kota Banda Aceh',
        shortName: 'Banda Aceh',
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
        heroPrompt: 'Gempa kuat?\nJauhi laut.',
        primaryGuideTab: 'earthquake',
        bpbdPhone: '0651-22290',
        defaultAssemblyPoint: 'Lapangan Blang Padang, Banda Aceh',
        searchAliases: ['banda aceh', 'kota banda aceh', 'ulee lheue', 'pesisir', 'kuta alam', 'aceh'],
      },
      {
        id: 'aceh_besar',
        name: 'Aceh Besar',
        shortName: 'Aceh Besar',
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
        heroPrompt: 'Gempa kuat?\nJauhi laut.',
        primaryGuideTab: 'earthquake',
        bpbdPhone: '0651-92113',
        defaultAssemblyPoint: 'Lapangan Kota Jantho, Aceh Besar',
        searchAliases: ['aceh besar', 'jantho', 'seulawah', 'lhoknga', 'lhoong', 'darussalam'],
      },
      {
        id: 'aceh_tengah',
        name: 'Aceh Tengah',
        shortName: 'Aceh Tengah',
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
        heroPrompt: 'Hujan lama?\nCek lereng.',
        primaryGuideTab: 'ground_movement',
        bpbdPhone: '0643-21113',
        defaultAssemblyPoint: 'Lapangan Musara Alun, Takengon',
        searchAliases: ['aceh tengah', 'takengon', 'gayo', 'lut tawar', 'bebesen', 'pegasing'],
      },
      {
        id: 'bener_meriah',
        name: 'Bener Meriah',
        shortName: 'Bener Meriah',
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
        heroPrompt: 'Hujan lama?\nCek lereng.',
        primaryGuideTab: 'ground_movement',
        bpbdPhone: '0643-7426113',
        defaultAssemblyPoint: 'Lapangan Sengeda, Simpang Tiga Redelong',
        searchAliases: ['bener meriah', 'redelong', 'simpang tiga', 'burni telong', 'gayo', 'bukit'],
      },
    ],
  },
];

export const ACEH_REGIONS: RegionInfo[] = PROVINCE_REGISTRY[0].regions;

export const ALL_REGIONS: RegionInfo[] = PROVINCE_REGISTRY.flatMap((p) => p.regions);

export function getRegionById(id: RegionId | null | undefined): RegionInfo {
  if (!id) return ACEH_REGIONS[0];
  return ALL_REGIONS.find((r) => r.id === id) ?? ACEH_REGIONS[0];
}

export function searchRegions(query: string): RegionInfo[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return ALL_REGIONS;
  return ALL_REGIONS.filter(
    (r) =>
      r.name.toLowerCase().includes(clean) ||
      r.shortName.toLowerCase().includes(clean) ||
      r.areaLabel.toLowerCase().includes(clean) ||
      r.searchAliases.some((alias) => alias.includes(clean))
  );
}

/**
 * Finds the nearest supported region from GPS coordinates using Haversine distance.
 */
export function findNearestRegion(lat: number, lng: number): RegionInfo {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let closest = ACEH_REGIONS[0];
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
