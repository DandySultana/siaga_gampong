import { RegionGeohazardSummary, RegionId } from '../types/geohazard';

/**
 * Placeholder geohazard summaries modeled 1:1 after MAGMA API v2 + Open-Meteo.
 * Each Aceh kabupaten reflects its real regional risk profile:
 * - Bener Meriah & Aceh Tengah (Dataran Tinggi Gayo): Gerakan tanah berulang saat musim hujan + G. Burni Telong
 * - Kota Banda Aceh & Aceh Besar (Pesisir): Gempa bumi & zona KRB tsunami pesisir + G. Seulawah Agam
 * All information is passed through verbatim without extra interpretation.
 */
export const MOCK_MAGMA_SUMMARIES: Record<RegionId, RegionGeohazardSummary> = {
  bener_meriah: {
    regionId: 'bener_meriah',
    regionName: 'Bener Meriah',
    updatedAtDisplay: '10 Des 2026, 14.32 WIB',
    updatedAtIso: '2026-12-10T14:32:00+07:00',
    sourceAttribution: 'MAGMA Indonesia, PVMBG',
    disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
    isOfflineCache: false,
    isStaleCache: false,
    widgetMood: 'info',
    headlineItemCategory: 'ground_movement',
    hazards: {
      ground_movement: {
        id: 'gm-bener-meriah-01',
        category: 'ground_movement',
        categoryLabel: 'Gerakan tanah',
        hasNewInfo: true,
        badgeText: 'Informasi baru',
        title: 'Potensi gerakan tanah di wilayah lereng',
        shortDescription:
          'Zona kerentanan gerakan tanah menengah–tinggi di area perbukitan Bener Meriah tercantum pada data PVMBG.',
        fullDescription:
          'Berdasarkan data Zona Kerentanan Gerakan Tanah PVMBG untuk dataran tinggi Bener Meriah, wilayah lereng dan tepi jalan perbukitan berada pada kelas kerentanan menengah hingga tinggi. Saat hujan sedang hingga lebat, tanah jenuh air dapat memicu longsoran pada tebing curam.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Periksa kondisi lereng dan retakan tanah di sekitar rumah saat hujan turun.',
          'Hindari berteduh atau melintas terlalu dekat dengan tebing yang curam.',
          'Ikuti arahan resmi dari BPBD setempat jika kondisi cuaca memburuk.',
        ],
        shortActionVoice: {
          id: 'Periksa retakan tanah di lereng sekitar rumah, jauhi tebing curam saat hujan, dan ikuti arahan resmi BPBD setempat.',
          aceh: 'Peureksa tanoh nyang reutak di binèh gle, peujioh dari teubing curam watee ujeuen, dan ikôt arahan resmi BPBD.',
          gayo: 'Perikse tanoh si retak i lereng sekitar umah, jauhi tebing curam waktu uren, den turuti arahan resmi BPBD.',
        },
        actionStepsSource: 'Panduan resmi mitigasi PVMBG & BPBD',
        locationLabel: 'Area perbukitan Bener Meriah',
        latitude: 4.7568,
        longitude: 96.8712,
        officialMetadata: [
          { label: 'Zona Kerentanan (MAGMA)', value: 'Menengah – Tinggi' },
          { label: 'Kabupaten', value: 'Bener Meriah, Aceh' },
        ],
      },
      volcano: {
        id: 'vol-burni-telong',
        category: 'volcano',
        categoryLabel: 'Gunung api',
        hasNewInfo: false,
        officialLevel: 1,
        officialLevelLabel: 'Level I (Normal)',
        title: 'Gunung Burni Telong — Level I (Normal)',
        shortDescription:
          'Aktivitas vulkanik terpantau stabil tanpa peningkatan kegempaan berarti.',
        fullDescription:
          'Laporan Aktivitas Gunung Api (VAR) Gunung Burni Telong (2.624 mdpl, Kabupaten Bener Meriah, Aceh) menunjukkan tingkat aktivitas resmi Level I (Normal). Pengamatan visual dan kegempaan vulkanik tidak menunjukkan peningkatan signifikan.',
        publishedAtDisplay: '10 Des 2026, 06.00 WIB',
        publishedAtIso: '2026-12-10T06:00:00+07:00',
        actionSteps: [
          'Masyarakat dan pendaki tetap mematuhi batas aman yang ditetapkan Pos Pengamatan Gunungapi Burni Telong.',
          'Hindari mendekati area kawah atau sumber gas vulkanik saat cuaca berkabut.',
          'Pantau pembaruan resmi melalui situs magma.esdm.go.id atau BPBD Bener Meriah.',
        ],
        shortActionVoice: {
          id: 'Patuhi batas aman Pos Pengamatan Burni Telong, hindari area kawah saat berkabut, dan pantau pembaruan resmi PVMBG.',
          aceh: 'Ikôt bateueh aman Pos Pengamatan Burni Telong, bék toe bak kawah watee meugabôt, dan pantau haba resmi PVMBG.',
          gayo: 'Patuhi batas aman Pos Pengamatan Burni Telong, enti dekat ku kawah waktu berkabut, den pantau keber resmi PVMBG.',
        },
        actionStepsSource: 'Rekomendasi baku PVMBG — Level I (Normal)',
        locationLabel: 'G. Burni Telong, Bener Meriah',
        latitude: 4.769,
        longitude: 96.821,
        officialMetadata: [
          { label: 'Tingkat Aktivitas Resmi', value: 'Level I (Normal)' },
          { label: 'Ketinggian Puncak', value: '2.624 mdpl' },
        ],
      },
      earthquake: {
        id: 'eq-bener-meriah-none',
        category: 'earthquake',
        categoryLabel: 'Gempa bumi',
        hasNewInfo: false,
        title: 'Tidak ada informasi terbaru',
        shortDescription:
          'Belum ada pembaruan kajian gempa bumi terasa di sekitar Bener Meriah.',
        fullDescription:
          'Belum terdapat laporan kajian gempa bumi terasa maupun gempa di atas magnitudo 5,0 SR dari PVMBG yang berpusat di sekitar Kabupaten Bener Meriah dalam pembaruan terakhir.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Kenali titik aman di dalam dan luar rumah (jauh dari kaca serta lemari tinggi).',
          'Siapkan tas siaga keluarga berisi dokumen penting, senter, dan obat-obatan dasar.',
          'Ikuti informasi resmi dari PVMBG, BMKG, dan BPBD jika merasakan guncangan.',
        ],
        shortActionVoice: {
          id: 'Tetap tenang, kenali titik aman di rumah, dan ikuti informasi resmi PVMBG serta BPBD jika merasakan guncangan.',
          aceh: 'Teunang droe, peureksa teumpat aman di rumoh, dan ikôt haba resmi PVMBG ngon BPBD meunyo na geumpa.',
          gayo: 'Tetap tenang, kenali tempat aman i umah, den turuti keber resmi PVMBG urum BPBD ike ara gempa.',
        },
        actionStepsSource: 'Panduan kesiapsiagaan resmi PVMBG & BNPB',
        locationLabel: 'Kabupaten Bener Meriah',
        latitude: 4.7568,
        longitude: 96.8712,
        officialMetadata: [
          { label: 'Status Kajian Gempa', value: 'Tidak ada kajian baru' },
          { label: 'Wilayah', value: 'Daratan Tinggi Bener Meriah' },
        ],
      },
    },
    openMeteo: {
      conditionLabel: 'Hujan sedang',
      precipitationMmPerHour: 6.4,
      temperatureC: 21,
      updatedAtDisplay: '10 Des 2026, 14.30 WIB',
      sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
    },
  },

  aceh_tengah: {
    regionId: 'aceh_tengah',
    regionName: 'Aceh Tengah',
    updatedAtDisplay: '10 Des 2026, 14.32 WIB',
    updatedAtIso: '2026-12-10T14:32:00+07:00',
    sourceAttribution: 'MAGMA Indonesia, PVMBG',
    disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
    isOfflineCache: false,
    isStaleCache: false,
    widgetMood: 'info',
    headlineItemCategory: 'ground_movement',
    hazards: {
      ground_movement: {
        id: 'gm-aceh-tengah-01',
        category: 'ground_movement',
        categoryLabel: 'Gerakan tanah',
        hasNewInfo: true,
        badgeText: 'Informasi baru',
        title: 'Zona kerentanan gerakan tanah sekitar Takengon',
        shortDescription:
          'Lereng perbukitan di sekitar Danau Lut Tawar tercantum pada zona kerentanan gerakan tanah menengah–tinggi PVMBG.',
        fullDescription:
          'Pemetaan geologi PVMBG menunjukkan wilayah perbukitan dan ruas jalan lintas di Aceh Tengah berada pada kelas kerentanan gerakan tanah menengah hingga tinggi, terutama pada musim hujan.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Waspadai retakan tanah baru atau aliran air keruh di lereng sekitar pemukiman.',
          'Kurangi kecepatan dan waspada material guguran saat melintasi jalan tebing.',
          'Laporkan tanda awal longsoran ke aparatur gampong atau BPBD Aceh Tengah.',
        ],
        shortActionVoice: {
          id: 'Waspadai retakan tanah dan air keruh di lereng, hati-hati di jalan tebing, dan lapor ke BPBD Aceh Tengah bila melihat tanda longsor.',
          aceh: 'Waspada tanoh reutak ngon ie keuroh di lereng, beu hati-hati bak jalan teubing, dan lapô u BPBD Aceh Tengah.',
          gayo: 'Waspada tanoh retak urum wih keruh i lereng, hati-hati i jelen tebing, den lapor ku BPBD Aceh Tengah ike ara tene longsor.',
        },
        actionStepsSource: 'Panduan resmi mitigasi PVMBG & BPBD',
        locationLabel: 'Dataran Tinggi Gayo, Aceh Tengah',
        latitude: 4.6275,
        longitude: 96.8472,
        officialMetadata: [
          { label: 'Zona Kerentanan (MAGMA)', value: 'Menengah – Tinggi' },
          { label: 'Kabupaten', value: 'Aceh Tengah, Aceh' },
        ],
      },
      volcano: {
        id: 'vol-burni-telong-at',
        category: 'volcano',
        categoryLabel: 'Gunung api',
        hasNewInfo: false,
        officialLevel: 1,
        officialLevelLabel: 'Level I (Normal)',
        title: 'Gunung Burni Telong — Level I (Normal)',
        shortDescription:
          'Gunung api aktif terdekat di dataran tinggi Gayo berada pada status resmi Level I (Normal).',
        fullDescription:
          'Berdasarkan data daftar gunung api aktif MAGMA Indonesia, Gunung Burni Telong (berbatasan dengan Aceh Tengah) berada pada status resmi Level I (Normal) tanpa peningkatan aktivitas vulkanik.',
        publishedAtDisplay: '10 Des 2026, 06.00 WIB',
        publishedAtIso: '2026-12-10T06:00:00+07:00',
        actionSteps: [
          'Tetap tenang dan beraktivitas seperti biasa sambil mengikuti informasi resmi PVMBG.',
          'Patuhi rekomendasi keselamatan jika mendaki kawasan pegunungan.',
          'Rujuk informasi terbaru melalui magma.esdm.go.id.',
        ],
        shortActionVoice: {
          id: 'Status Gunung Burni Telong Level I Normal. Tetap tenang dan pantau informasi resmi melalui MAGMA Indonesia.',
          aceh: 'Status Gunong Burni Telong Level I Normal. Teunang droe dan pantau haba resmi dari MAGMA Indonesia.',
          gayo: 'Status Bur Burni Telong Level I Normal. Tetap tenang den pantau keber resmi ari MAGMA Indonesia.',
        },
        actionStepsSource: 'Rekomendasi baku PVMBG — Level I (Normal)',
        locationLabel: 'Sekitar G. Burni Telong & Aceh Tengah',
        latitude: 4.769,
        longitude: 96.821,
        officialMetadata: [
          { label: 'Tingkat Aktivitas Resmi', value: 'Level I (Normal)' },
          { label: 'Jarak dari Takengon', value: '± 16 km' },
        ],
      },
      earthquake: {
        id: 'eq-aceh-tengah-none',
        category: 'earthquake',
        categoryLabel: 'Gempa bumi',
        hasNewInfo: false,
        title: 'Tidak ada informasi terbaru',
        shortDescription:
          'Belum ada pembaruan kajian gempa bumi terasa di sekitar Aceh Tengah.',
        fullDescription:
          'Belum ada laporan kajian gempa bumi terasa terbaru dari PVMBG di wilayah Aceh Tengah. Sebagai wilayah dekat Sesar Sumatera, kesiapsiagaan dasar tetap dianjurkan.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Pastikan perabot berat terikat kuat agar tidak mudah roboh saat guncangan.',
          'Kenali jalur keluar rumah menuju ruang terbuka yang aman.',
          'Ikuti informasi resmi PVMBG dan BPBD Aceh Tengah jika terjadi gempa.',
        ],
        shortActionVoice: {
          id: 'Kenali jalur keluar menuju ruang terbuka yang aman dan ikuti arahan resmi BPBD Aceh Tengah jika terjadi gempa.',
          aceh: 'Peureksa jalan teubiet u teumpat teubuka nyang aman dan ikôt arahan resmi BPBD Aceh Tengah meunyo na geumpa.',
          gayo: 'Kenali jelen keluar ku ruang terbuka si aman den turuti arahan resmi BPBD Aceh Tengah ike terjadi gempa.',
        },
        actionStepsSource: 'Panduan kesiapsiagaan resmi PVMBG & BNPB',
        locationLabel: 'Takengon, Aceh Tengah',
        latitude: 4.6275,
        longitude: 96.8472,
        officialMetadata: [
          { label: 'Status Kajian Gempa', value: 'Tidak ada kajian baru' },
          { label: 'Zona KRB Gempa (MAGMA)', value: 'Menengah – Tinggi' },
        ],
      },
    },
    openMeteo: {
      conditionLabel: 'Hujan ringan',
      precipitationMmPerHour: 3.1,
      temperatureC: 20,
      updatedAtDisplay: '10 Des 2026, 14.30 WIB',
      sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
    },
  },

  banda_aceh: {
    regionId: 'banda_aceh',
    regionName: 'Kota Banda Aceh',
    updatedAtDisplay: '10 Des 2026, 14.32 WIB',
    updatedAtIso: '2026-12-10T14:32:00+07:00',
    sourceAttribution: 'MAGMA Indonesia, PVMBG',
    disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
    isOfflineCache: false,
    isStaleCache: false,
    widgetMood: 'calm',
    headlineItemCategory: 'earthquake',
    hazards: {
      ground_movement: {
        id: 'gm-banda-aceh-none',
        category: 'ground_movement',
        categoryLabel: 'Gerakan tanah',
        hasNewInfo: false,
        title: 'Tidak ada informasi terbaru',
        shortDescription:
          'Tidak terdapat laporan gerakan tanah di Kota Banda Aceh.',
        fullDescription:
          'Tidak terdapat laporan kejadian gerakan tanah terbaru di Kota Banda Aceh pada basis data tanggapan kejadian PVMBG.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Tetap jaga kebersihan saluran drainase lingkungan saat hujan lebat.',
          'Waspadai tebing atau tanggul sungai yang tergerus air.',
          'Ikuti informasi resmi BPBD Kota Banda Aceh saat cuaca ekstrem.',
        ],
        shortActionVoice: {
          id: 'Tetap jaga saluran air dan ikuti informasi resmi BPBD Kota Banda Aceh saat cuaca ekstrem.',
          aceh: 'Jaga saluran ie dan ikôt haba resmi BPBD Kota Banda Aceh watee cuaca ekstrem.',
          gayo: 'Jaga saluran wih den turuti keber resmi BPBD Kota Banda Aceh waktu cuaca ekstrem.',
        },
        actionStepsSource: 'Panduan kesiapsiagaan resmi PVMBG & BPBD',
        locationLabel: 'Kota Banda Aceh',
        latitude: 5.5483,
        longitude: 95.3238,
        officialMetadata: [
          { label: 'Zona Kerentanan (MAGMA)', value: 'Sangat Rendah – Rendah' },
          { label: 'Kota', value: 'Kota Banda Aceh' },
        ],
      },
      volcano: {
        id: 'vol-seulawah-agam-bna',
        category: 'volcano',
        categoryLabel: 'Gunung api',
        hasNewInfo: false,
        officialLevel: 1,
        officialLevelLabel: 'Level I (Normal)',
        title: 'Gunung Seulawah Agam — Level I (Normal)',
        shortDescription:
          'Gunung api aktif terdekat dari Banda Aceh terpantau pada status resmi Level I (Normal).',
        fullDescription:
          'Gunung Seulawah Agam (1.810 mdpl, Aceh Besar) sebagai gunung api aktif terdekat dari Kota Banda Aceh berada pada status resmi Level I (Normal) menurut MAGMA Indonesia, PVMBG.',
        publishedAtDisplay: '10 Des 2026, 06.00 WIB',
        publishedAtIso: '2026-12-10T06:00:00+07:00',
        actionSteps: [
          'Aktivitas masyarakat berjalan normal; tidak ada pembatasan aktivitas di Banda Aceh.',
          'Pantau status gunung api resmi secara berkala melalui MAGMA Indonesia.',
          'Ikuti arahan resmi PVMBG apabila terjadi perubahan tingkat aktivitas.',
        ],
        shortActionVoice: {
          id: 'Status Gunung Seulawah Agam Level I Normal. Aktivitas berjalan normal dan pantau informasi resmi PVMBG.',
          aceh: 'Status Gunong Seulawah Agam Level I Normal. Aktivitas biasa mantong dan pantau haba resmi PVMBG.',
          gayo: 'Status Bur Seulawah Agam Level I Normal. Aktivitas biasa den pantau keber resmi PVMBG.',
        },
        actionStepsSource: 'Rekomendasi baku PVMBG — Level I (Normal)',
        locationLabel: 'G. Seulawah Agam (± 42 km dari Banda Aceh)',
        latitude: 5.448,
        longitude: 95.658,
        officialMetadata: [
          { label: 'Tingkat Aktivitas Resmi', value: 'Level I (Normal)' },
          { label: 'Ketinggian Puncak', value: '1.810 mdpl' },
        ],
      },
      earthquake: {
        id: 'eq-banda-aceh-info',
        category: 'earthquake',
        categoryLabel: 'Gempa bumi & Tsunami',
        hasNewInfo: false,
        title: 'Belum ada kajian gempa baru — Zona KRB Pesisir',
        shortDescription:
          'Belum ada laporan gempa bumi terbaru. Pesisir Banda Aceh tercatat pada Kawasan Rawan Bencana Gempa & Tsunami PVMBG.',
        fullDescription:
          'Tidak terdapat kajian gempa bumi baru di sekitar Kota Banda Aceh. Berdasarkan data Geospatial Geohazard Awareness PVMBG, kawasan pesisir Banda Aceh merupakan Kawasan Rawan Bencana Gempa Bumi dan Tsunami sehingga warga perlu selalu mengenali rute evakuasi terdekat.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Kenali rambu jalur evakuasi tsunami dan gedung penyelamatan terdekat di gampong Anda.',
          'Jika merasakan gempa kuat dan lama di pesisir, segera menjauh dari pantai menuju tempat tinggi.',
          'Ikuti peringatan resmi dari BMKG, PVMBG, dan BPBD Kota Banda Aceh.',
        ],
        shortActionVoice: {
          id: 'Kenali jalur evakuasi tsunami terdekat. Jika merasakan gempa kuat dan lama di pesisir, segera menjauh dari pantai menuju tempat tinggi.',
          aceh: 'Peureksa jalur evakuasi tsunami nyang paleng toe. Meunyo na geumpa teuga ngon trep di pante, sigra peujioh dari laôt u teumpat manyang.',
          gayo: 'Kenali jelen evakuasi tsunami si paling dekat. Ike ara gempa keras i pesisir, segera menjauh ari laut ku tempat si atas.',
        },
        actionStepsSource: 'Panduan resmi kesiapsiagaan PVMBG & BPBD Aceh',
        locationLabel: 'Pesisir Kota Banda Aceh',
        latitude: 5.5483,
        longitude: 95.3238,
        officialMetadata: [
          { label: 'Kajian Gempa Baru', value: 'Nihil' },
          { label: 'KRB Tsunami (MAGMA)', value: 'Kawasan Pesisir — Siaga Jalur Evakuasi' },
        ],
      },
    },
    openMeteo: {
      conditionLabel: 'Berawan',
      precipitationMmPerHour: 0.2,
      temperatureC: 30,
      updatedAtDisplay: '10 Des 2026, 14.30 WIB',
      sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
    },
  },

  aceh_besar: {
    regionId: 'aceh_besar',
    regionName: 'Aceh Besar',
    updatedAtDisplay: '10 Des 2026, 14.32 WIB',
    updatedAtIso: '2026-12-10T14:32:00+07:00',
    sourceAttribution: 'MAGMA Indonesia, PVMBG',
    disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
    isOfflineCache: false,
    isStaleCache: false,
    widgetMood: 'calm',
    headlineItemCategory: 'volcano',
    hazards: {
      ground_movement: {
        id: 'gm-aceh-besar-none',
        category: 'ground_movement',
        categoryLabel: 'Gerakan tanah',
        hasNewInfo: false,
        title: 'Tidak ada laporan kejadian baru',
        shortDescription:
          'Belum ada laporan tanggapan gerakan tanah baru di Aceh Besar; tetap waspada di jalur perbukitan Seulawah.',
        fullDescription:
          'Tidak terdapat laporan kejadian gerakan tanah terbaru di Kabupaten Aceh Besar. Untuk area perbukitan seperti Lembah Seulawah dan Lhoong, kewaspadaan tetap diperlukan saat curah hujan tinggi.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Waspada potensi guguran batu/tanah saat berkendara di jalur perbukitan saat hujan deras.',
          'Periksa saluran pembuangan air di sekitar lereng pemukiman.',
          'Ikuti informasi resmi BPBD Aceh Besar bila cuaca memburuk.',
        ],
        shortActionVoice: {
          id: 'Hati-hati melintasi jalur perbukitan Seulawah saat hujan deras dan ikuti arahan resmi BPBD Aceh Besar.',
          aceh: 'Beu hati-hati watee liwat jalan gle Seulawah watee ujeuen raya, dan ikôt arahan resmi BPBD Aceh Besar.',
          gayo: 'Hati-hati waktu liwat jelen bukit Seulawah waktu uren lebat, den turuti arahan resmi BPBD Aceh Besar.',
        },
        actionStepsSource: 'Panduan resmi mitigasi PVMBG & BPBD',
        locationLabel: 'Perbukitan & Pesisir Aceh Besar',
        latitude: 5.3829,
        longitude: 95.4778,
        officialMetadata: [
          { label: 'Zona Kerentanan (MAGMA)', value: 'Rendah – Menengah (Perbukitan)' },
          { label: 'Kabupaten', value: 'Aceh Besar, Aceh' },
        ],
      },
      volcano: {
        id: 'vol-seulawah-agam',
        category: 'volcano',
        categoryLabel: 'Gunung api',
        hasNewInfo: false,
        officialLevel: 1,
        officialLevelLabel: 'Level I (Normal)',
        title: 'Gunung Seulawah Agam — Level I (Normal)',
        shortDescription:
          'Aktivitas vulkanik Gunung Seulawah Agam tercatat pada status resmi Level I (Normal).',
        fullDescription:
          'Laporan Aktivitas Gunung Api (VAR) Gunung Seulawah Agam (1.810 mdpl, Kabupaten Aceh Besar) menunjukkan status resmi Level I (Normal). Tidak teramati peningkatan aktivitas vulkanik.',
        publishedAtDisplay: '10 Des 2026, 06.00 WIB',
        publishedAtIso: '2026-12-10T06:00:00+07:00',
        actionSteps: [
          'Masyarakat dan pengunjung dapat beraktivitas normal sambil menjaga keamanan sekitar gunung.',
          'Hindari mendekati kawah aktif atau solfatara tanpa pendampingan resmi.',
          'Pantau informasi resmi PVMBG di magma.esdm.go.id.',
        ],
        shortActionVoice: {
          id: 'Gunung Seulawah Agam berada di Level I Normal. Hindari mendekati kawah aktif dan pantau pembaruan resmi PVMBG.',
          aceh: 'Gunong Seulawah Agam bak Level I Normal. Bék toe bak kawah aktif dan pantau haba resmi PVMBG.',
          gayo: 'Bur Seulawah Agam i Level I Normal. Enti dekat ku kawah aktif den pantau keber resmi PVMBG.',
        },
        actionStepsSource: 'Rekomendasi baku PVMBG — Level I (Normal)',
        locationLabel: 'G. Seulawah Agam, Aceh Besar',
        latitude: 5.448,
        longitude: 95.658,
        officialMetadata: [
          { label: 'Tingkat Aktivitas Resmi', value: 'Level I (Normal)' },
          { label: 'Ketinggian Puncak', value: '1.810 mdpl' },
        ],
      },
      earthquake: {
        id: 'eq-aceh-besar-none',
        category: 'earthquake',
        categoryLabel: 'Gempa bumi & Tsunami',
        hasNewInfo: false,
        title: 'Tidak ada informasi terbaru',
        shortDescription:
          'Belum ada pembaruan kajian gempa bumi terasa di sekitar Kabupaten Aceh Besar.',
        fullDescription:
          'Belum terdapat laporan kajian gempa bumi terasa terbaru dari PVMBG di wilayah Kabupaten Aceh Besar. Wilayah pesisir Aceh Besar tetap perlu mengenali jalur evakuasi tsunami setempat.',
        publishedAtDisplay: '10 Des 2026, 14.32 WIB',
        publishedAtIso: '2026-12-10T14:32:00+07:00',
        actionSteps: [
          'Kenali titik kumpul aman dan jalur evakuasi gampong terutama di kecamatan pesisir.',
          'Jika terjadi gempa kuat dan lama di pesisir, segera menjauh dari pantai menuju tempat tinggi.',
          'Ikuti arahan resmi dari PVMBG, BMKG, dan BPBD Aceh Besar.',
        ],
        shortActionVoice: {
          id: 'Kenali titik kumpul aman dan jalur evakuasi pesisir, lalu ikuti arahan resmi BPBD Aceh Besar jika terjadi gempa.',
          aceh: 'Peureksa teumpat kumpul aman ngon jalur evakuasi pante, dan ikôt arahan resmi BPBD Aceh Besar meunyo na geumpa.',
          gayo: 'Kenali tempat kumpul aman urum jelen evakuasi pesisir, den turuti arahan resmi BPBD Aceh Besar ike ara gempa.',
        },
        actionStepsSource: 'Panduan kesiapsiagaan resmi PVMBG & BNPB',
        locationLabel: 'Kabupaten Aceh Besar',
        latitude: 5.3829,
        longitude: 95.4778,
        officialMetadata: [
          { label: 'Status Kajian Gempa', value: 'Tidak ada kajian baru' },
          { label: 'Wilayah', value: 'Pesisir & Daratan Aceh Besar' },
        ],
      },
    },
    openMeteo: {
      conditionLabel: 'Berawan sebagian',
      precipitationMmPerHour: 0.8,
      temperatureC: 29,
      updatedAtDisplay: '10 Des 2026, 14.30 WIB',
      sourceLabel: 'Cuaca pelengkap: Open-Meteo (bukan status MAGMA)',
    },
  },
};
