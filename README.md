# Siaga Gampong — Aplikasi Kesiapsiagaan Bencana Geologi Berbasis Daerah

**MAGMA API Hackathon 2026 — Pusat Vulkanologi dan Mitigasi Bencana Geologi (PVMBG), Badan Geologi, Kementerian ESDM**

> **Disclaimer:** Aplikasi *Siaga Gampong* meneruskan data resmi dari **MAGMA Indonesia, PVMBG** secara apa adanya tanpa penafsiran tambahan. **Aplikasi ini bukan kanal peringatan resmi PVMBG.**

---

## 1. Permasalahan yang Diselesaikan
Banyak warga tidak sempat atau tidak terbiasa membuka aplikasi maupun portal kebencanaan secara rutin, padahal tiap kabupaten/kota memiliki karakter risiko geologi yang sangat berbeda:
- **Wilayah pesisir (Kota Banda Aceh & Aceh Besar):** risiko utama gempa bumi dan potensi tsunami pesisir (serta gunung api Seulawah Agam di Aceh Besar).
- **Dataran tinggi Gayo (Aceh Tengah & Bener Meriah):** risiko gerakan tanah (longsor) berulang saat musim hujan serta gunung api aktif (Gunung Burni Telong).

Selain itu, sebagian wilayah pedesaan dan dataran tinggi sering mengalami sinyal internet yang lemah serta perbedaan bahasa keseharian (Bahasa Aceh dan Bahasa Gayo).

## 2. Solusi & Fitur Utama
*Siaga Gampong* adalah aplikasi kesiapsiagaan bencana geologi berbasis daerah, dimulai dari **Provinsi Aceh** dengan **arsitektur modular per provinsi & kabupaten/kota** agar mudah diperluas ke provinsi lain di Indonesia dan dipelihara oleh PVMBG:

1. **Filter Bencana Relevan per Kabupaten/Kota:** Pengguna cukup memilih kabupaten/kota (atau tekan *"Gunakan lokasi saya"* berbasis GPS + MAGMA Geospatial API). Beranda hanya menampilkan informasi bencana geologi yang relevan untuk wilayah tersebut.
2. **Notifikasi Suara Berbahasa Lokal + Panduan Tindakan Singkat:** Mendukung suara **Bahasa Indonesia, Bahasa Aceh, dan Bahasa Gayo** secara deterministik (bukan AI generatif) yang langsung membacakan sumber resmi, waktu pembaruan, informasi utama, dan panduan tindakan singkat baku PVMBG/BPBD sehingga warga memahami situasi **tanpa harus membuka aplikasi**.
3. **Widget Layar Utama Android (`SiagaGampongWidget`):** Widget native Android (`react-native-android-widget`) menampilkan daerah pilihan, maskot indikator kondisi yang mencerminkan data resmi, informasi terakhir, waktu pembaruan, **tombol cepat putar suara langsung dari Home Screen**, serta baris atribusi resmi MAGMA.
4. **Mode Offline (Cache Lokal dengan Penanda Jelas):** Data terakhir dari MAGMA tersimpan di penyimpanan perangkat (`AsyncStorage`) sehingga tetap dapat dibuka saat sinyal lemah/internet mati, disertai label eksplisit **`Data offline`** dan waktu pembaruan terakhir.
5. **Data Hujan Pelengkap Open-Meteo (Terpisah Jelas):** Menampilkan kondisi hujan dan suhu setempat dari Open-Meteo (CC-BY 4.0) dengan label terpisah (`Cuaca pelengkap: Open-Meteo (bukan status MAGMA)`) tanpa mencampur atau menafsir ulang data MAGMA.
6. **Mode Ganda (Reguler/Dewasa & Lansia 60+):** Alur onboarding bercabang sejak awal — **Mode Reguler (<60 tahun)** dengan beranda ringkas, panduan Gempa/Longsor/Gunung api, Darurat (SMS *"Saya aman"*, 112, BPBD daerah, titik kumpul offline), Kontak Keluarga, Tas Siaga + Riwayat info; serta **Mode Lansia (60+ tahun)** kontras tinggi dengan 3 tombol raksasa (*Dengar*, *Darurat*, *Panduan*) yang bisa dialihkan kapan saja via Pengaturan (*Mode mudah*).
7. **Jam Senyap (`22.00 – 05.00 WIB`) + Pengecualian Siaga & Awas:** Pengguna dapat mengatur jenis bencana, filter (*Yang penting* / *Semua info*), bahasa suara, volume, jam senyap, dan menjaga status **Siaga & Awas tetap berbunyi**.

## 3. Arsitektur & Pemanfaatan API MAGMA
Sesuai **Ketentuan Teknis dan Keamanan (Lampiran Bagian 2 & 3)**, seluruh autentikasi dan permintaan ke API MAGMA dilakukan **hanya dari sisi server (`backend/`)**. Aplikasi mobile tidak pernah menyimpan `App ID`, `Secret Key`, maupun `Bearer Token`.

```text
[MAGMA Open API v2 (vsi.esdm.go.id/data)] ──(polling >= 60 dtk + cache)──┐
                                                                          ▼
[Open-Meteo API (cuaca pelengkap)] ────────────────────────────► [Backend Node.js (HTTPS)]
                                                                          │
                   ┌──────────────────────────────────────────────────────┴─────────────────────────┐
                   ▼ (REST JSON tervalidasi Zod)                                                    ▼ (Push saat ada update)
        [Aplikasi Mobile React Native Expo] ◄─────────────────────── [FCM / Modular NotificationProvider]
         ├── Cache Offline (AsyncStorage)
         ├── Widget Layar Utama Android (react-native-android-widget)
         ├── Peta Wilayah (OpenStreetMap)
         └── Suara Lokal Deterministik (Indonesia / Aceh / Gayo)
```

### Endpoint MAGMA API v2 yang Dimanfaatkan (`backend/src/services/magmaClient.ts`)
- `POST /api/login/stakeholder` — Autentikasi server-side dengan penyimpanan & pemakaian ulang `Bearer Token` persisten serta *cooldown* login ≥ 65 menit (patuh batas 1 login/jam).
- `GET /api/public/geohazard/my-location` — Deteksi otomatis kabupaten/kota dan poligon Kawasan Rawan Bencana (KRB) gunung api, gerakan tanah, gempa, dan tsunami.
- `GET /api/v2/volcano/list`, `GET /api/v2/volcano/var`, `GET /api/v2/volcano/ven` — Status tingkat aktivitas gunung api resmi (Level I–IV), laporan aktivitas berkala (VAR), kejadian letusan (VEN), dan rekomendasi resmi PVMBG.
- `GET /api/v2/ground-movement/filter` & `GET /api/v2/ground-movement/:id` — Tanggapan kejadian gerakan tanah per `province_id` & `city_id` beserta rekomendasi resmi PVMBG.
- `GET /api/v2/earthquake-tsunami/filter` — Kajian gempa bumi & potensi tsunami resmi PVMBG.
- `GET /api/v2/area/provinces/:province_id/cities` — Referensi wilayah administratif untuk perluasan lintas provinsi.

## 4. Struktur Repositori
```text
.
├── backend/                 # Server proxy Node.js + TypeScript (MAGMA v2, Open-Meteo, cache, FCM)
│   ├── .env.example         # Contoh konfigurasi aman tanpa rahasia
│   └── src/
│       ├── config/          # env.ts (validasi Zod) & regions.ts (modul Provinsi -> Kab/Kota)
│       ├── services/        # magmaClient, openMeteoClient, cacheStore, regionAggregator, poller, notificationProvider
│       ├── scripts/         # smokeTest.ts (uji otomatis seluruh endpoint & validasi keamanan)
│       ├── app.ts           # Express 5 + Helmet + CORS + Rate Limit + Zod
│       └── server.ts
├── mobile/                  # Aplikasi React Native + Expo + TypeScript
│   ├── .env.example         # Hanya menyimpan EXPO_PUBLIC_API_BASE_URL (tanpa secret MAGMA)
│   ├── app.json             # Konfigurasi Expo + plugin react-native-android-widget
│   └── src/
│       ├── theme/           # Design tokens (warna, tipografi Poppins/Lato/Source Code Pro)
│       ├── data/            # regions.ts, voiceScripts.ts, mockMagmaData.ts
│       ├── services/        # apiClient, storageService, voiceService, notificationService, widgetSyncService
│       ├── components/      # GradientSurface, Illustrations, MorphPrimitives, AttributionFooter, RegionMapCard, VoiceTranscriptBanner
│       ├── screens/         # Welcome, SelectAge, SelectRegion, SelectLanguage, PermissionSetup, Home, Detail, Guide, Emergency, FamilyContacts, EmergencyBag, Settings, WidgetHub, ElderlySetup, ElderlyHome, ElderlyGuide, ElderlyEmergency, ElderlyWidget
│       └── widget/          # SiagaGampongWidget.tsx & widgetTaskHandler.tsx (Android Home Screen Widget)
└── docs/
    ├── DEPENDENCIES_AND_LICENSES.md   # Daftar lengkap komponen, versi, sumber, dan lisensi
    └── SECURITY_AUDIT.md              # Laporan keamanan & hasil pemindaian npm audit
```

## 5. Petunjuk Instalasi & Menjalankan Aplikasi

### Prasyarat
- Node.js ≥ 20 LTS & npm
- Android SDK & JDK 17 (hanya jika ingin build APK native untuk Android Home Screen Widget)

### A. Menjalankan Backend (`backend/`)
```powershell
cd backend
copy .env.example .env
# Edit .env: isi MAGMA_APP_ID dan MAGMA_SECRET_KEY dari panitia
# (Biarkan PLACEHOLDER jika ingin menguji mode demo + live public geospatial & Open-Meteo)
npm install
npm run dev
```
Verifikasi otomatis backend:
```powershell
npm run typecheck
npm run build
npm run test:smoke
```

### B. Menjalankan Aplikasi Mobile (`mobile/`)
```powershell
cd mobile
copy .env.example .env
npm install
# Pratinjau cepat di browser:
npm run web
# Atau jalankan dengan Expo Go di HP Android:
npm start
```

### C. Build Native Android (Untuk Memasang Widget Layar Utama Asli)
```powershell
cd mobile
npx expo prebuild --platform android
npx expo run:android
```
Setelah terpasang di HP/emulator Android, tekan tombol **"Pasang Widget ke Layar Utama Android"** di menu *Widget & Notifikasi* (atau tahan layar utama Android → *Widget* → pilih **Siaga Gampong**).

### D. Panduan Deploy HTTPS (Untuk Demonstrasi Daring)
Backend `backend/` siap dideploy ke platform cloud dengan HTTPS otomatis (mis. Render, Railway, Koyeb, atau VPS dengan Nginx + Let's Encrypt):
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Set environment variable sesuai `backend/.env.example` (`NODE_ENV=production`, `MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, `ALLOWED_ORIGINS`).
- Arahkan `EXPO_PUBLIC_API_BASE_URL` di `mobile/.env` ke URL `https://...` backend tersebut.

## 6. Kepatuhan Lisensi, Keamanan & Pengungkapan Penggunaan AI
- **Daftar Komponen & Lisensi Open Source:** Lihat [docs/DEPENDENCIES_AND_LICENSES.md](docs/DEPENDENCIES_AND_LICENSES.md). Seluruh komponen runtime menggunakan lisensi open source permisif (`MIT`, `Apache-2.0`, `BSD-2-Clause`, `OFL-1.1`). Layanan FCM yang diizinkan panitia dibungkus dalam antarmuka modular `NotificationProvider` sehingga mudah diganti alternatif open source (`ntfy` / `UnifiedPush`).
- **Audit Keamanan & Hasil `npm audit`:** Lihat [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md).
- **Penggunaan Asisten Kecerdasan Artifisial (Lampiran Bagian 9):**
  - **Asisten AI yang digunakan:** Google Gemini (Antigravity coding assistant) dan Google Stitch (eksplorasi mockup antarmuka).
  - **Kegunaan:** Membantu perancangan arsitektur proyek, penulisan kerangka kode TypeScript/React Native/Node.js, validasi kepatuhan terhadap peraturan hackathon, debugging, dan penyusunan dokumentasi teknis.
  - **Penting:** Aplikasi *Siaga Gampong* **tidak** menggunakan API AI berbayar maupun AI generatif pada saat runtime; seluruh informasi kebencanaan diteruskan apa adanya dari MAGMA Indonesia, PVMBG, dan suara lokal menggunakan template deterministik.
