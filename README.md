# Siaga Gampong — Aplikasi Kesiapsiagaan Bencana Geologi Berbasis Daerah

**MAGMA API Hackathon 2026 — Pusat Vulkanologi dan Mitigasi Bencana Geologi (PVMBG), Badan Geologi, Kementerian ESDM**

> **Disclaimer:** Aplikasi _Siaga Gampong_ meneruskan informasi kebencanaan geologi dari **MAGMA Indonesia, PVMBG** secara apa adanya tanpa penafsiran tambahan. **Aplikasi ini bukan kanal peringatan resmi PVMBG.**

---

## Link Video Demo & Aplikasi

- **Landing Page & Unduh APK Android:** https://landing-page-siaga-gampong.vercel.app/
- **Video Demo Pengguna:** https://youtu.be/tLhMwb2XTGg?si=CbzpIJk01K9MhWyN
- **Repositori GitHub:** https://github.com/DandySultana/siaga_gampong

---

## 1. Ringkasan Masalah & Solusi

Banyak warga tidak sempat atau tidak terbiasa membuka portal kebencanaan secara rutin, padahal setiap daerah di Aceh memiliki karakter risiko geologi yang berbeda:

- **Wilayah pesisir (Kota Banda Aceh & Aceh Besar):** risiko gempa bumi dan tsunami pesisir, serta pemantauan gunung api **Seulawah Agam**.
- **Dataran tinggi Gayo (Aceh Tengah & Bener Meriah):** risiko gerakan tanah (longsor) berulang saat musim hujan serta gunung api **Bur Ni Telong**.

**Siaga Gampong** menghadirkan aplikasi kesiapsiagaan bencana geologi berbasis daerah dengan **dua mode tampilan ramah usia** (**Mode Reguler <60 tahun** dan **Mode Mudah / Lansia 60+ tahun**):

1. **Filter Bencana Relevan per Kabupaten/Kota:** Cukup pilih kabupaten/kota (ketik atau deteksi otomatis lewat GPS + MAGMA Geospatial API) agar warga hanya menerima info yang relevan dengan wilayahnya.
2. **Notifikasi Suara Bahasa Lokal + Panduan Singkat:** Mendukung suara deterministik **Bahasa Indonesia, Bahasa Aceh, dan Bahasa Gayo** (tanpa AI generatif) lengkap dengan sumber resmi, waktu pembaruan, informasi utama, dan panduan tindakan singkat PVMBG/BPBD.
3. **Widget Layar Utama Android (`SiagaGampongWidget`):** Menampilkan status terakhir MAGMA langsung di layar utama HP beserta tombol putar suara cepat dan atribusi wajib.
4. **Siap Offline & Sinyal Lemah:** Data terakhir MAGMA, kontak keluarga, isi pesan SMS darurat, daftar tas siaga, dan titik kumpul gampong tersimpan di perangkat sehingga tetap dapat diakses saat internet mati (dengan penanda eksplisit `Data tersimpan (offline)` dan waktu pembaruan terakhir).
5. **Cuaca Pelengkap Open-Meteo:** Menampilkan kondisi hujan dan suhu setempat dari Open-Meteo (CC BY 4.0) secara terpisah dari status resmi MAGMA Indonesia, PVMBG.
6. **Arsitektur Modular per Provinsi/Kabupaten:** Memulai dari Provinsi Aceh (`province_id=11`) dan mudah diperluas ke provinsi lain di Indonesia serta dipelihara oleh PVMBG.

---

## 2. Tata Cara Penggunaan Aplikasi

### A. Pengaturan Awal (Saat Pertama Kali Membuka Aplikasi)

1. **Layar Selamat Datang (_Welcome_):** Tekan tombol **Mulai**.
2. **Pilih Pengguna (_Siapa yang memakai?_):**
   - Pilih **Anak muda / dewasa (Di bawah 60 tahun)** untuk masuk ke **Mode Reguler** (fitur lengkap).
   - Pilih **Lansia (60 tahun ke atas)** untuk masuk ke **Mode Mudah / Lansia** (tombol raksasa, teks ekstra besar, kontras tinggi).
   - _Catatan:_ Mode tampilan dapat diganti kapan saja melalui menu **Pengaturan**.

### B. Alur Mode Reguler (Anak Muda / Dewasa)

1. **Pilih Daerah (_Anda di daerah mana?_):**
   - Ketik nama kabupaten/kota di kolom pencarian (contoh: _Banda Aceh_, _Aceh Besar_, _Aceh Tengah_, _Bener Meriah_) atau tekan **Gunakan lokasi saya** untuk deteksi otomatis berbasis GPS dan poligon KRB PVMBG.
   - Tekan **Lanjut**.
2. **Pilih Bahasa Suara:**
   - Pilih bahasa pengumuman suara: **Indonesia**, **Aceh**, atau **Gayo**.
   - Tekan **Dengar contoh** untuk langsung mencoba suara, lalu tekan **Lanjut**.
3. **Pastikan Peringatan Bunyi:**
   - Tekan **Aktifkan** pada _Izinkan notifikasi_, _Izinkan jalan di latar_, dan _Pasang widget_ agar info baru tetap terdengar meski aplikasi tidak dibuka.
   - Tekan **Bunyikan contoh** untuk menguji suara & notifikasi, lalu tekan **Selesai** untuk masuk ke Dashboard.
4. **Menggunakan Dashboard Utama:**
   - **Kartu Utama (Biru Kobalt):** Menampilkan pengingat kesiapsiagaan sesuai karakter daerah. Tekan tombol **Putar (`▶`)** di pojok kanan bawah kartu untuk langsung mendengarkan ringkasan info MAGMA terkini dalam bahasa pilihan Anda (tekan lagi untuk menghentikan).
   - **Kartu Bencana Relevan (2 Kolom):** Menampilkan ringkasan status **Gempa / Gerakan tanah** dan status gunung api terdekat (**Seulawah Agam** / **Bur Ni Telong**). Ketuk salah satu kartu untuk membuka **Detail Informasi** lengkap beserta metadata resmi PVMBG, langkah yang perlu dilakukan, peta wilayah OpenStreetMap, dan tombol **Dengarkan detail**.
   - **Bilah Cuaca Open-Meteo:** Menampilkan cuaca dan suhu terkini setempat (data pelengkap terpisah dari MAGMA).
   - **Ganti Daerah:** Ketuk ikon pin lokasi di kiri atas atau nama daerah di bagian atas Dashboard.
   - **Tarik ke bawah (_Pull-to-Refresh_):** Memperbarui data langsung dari backend MAGMA.
5. **Menu Panduan (Navigasi Bawah Kiri — _Panduan_):**
   - Pilih tab **Gempa**, **Longsor**, atau **Gunung api** untuk membaca 3 langkah kesiapsiagaan ringkas.
   - Tekan **Dengar (Bahasa Indonesia/Aceh/Gayo)** untuk mendengarkan panduan secara lisan.
6. **Menu Darurat (Tombol Merah _Darurat_ di Dashboard):**
   - **Saya aman:** Ketuk lingkaran putih besar untuk langsung membuka SMS siap kirim ke seluruh kontak keluarga (bekerja lewat jaringan seluler meski tanpa internet).
   - **Panggil darurat 112:** Menghubungi nomor darurat nasional `112`.
   - **BPBD daerah:** Menghubungi nomor BPBD kabupaten/kota terpilih secara langsung.
   - **Titik kumpul:** Menampilkan titik kumpul evakuasi gampong yang tersimpan offline. Tekan **Ubah** untuk mencatat titik kumpul gampong Anda sendiri.
   - **Atur Keluarga:** Ketuk ikon grup di kanan atas atau tautan _Atur Keluarga_ untuk menambah/menghapus nomor HP keluarga serta mengubah teks **ISI PESAN** SMS (bawaan: _"Saya aman. Jangan khawatir."_).
7. **Menu Tas Siaga & Riwayat Info (Tombol Putih _Tas siaga_ di Dashboard):**
   - Centang 5 perlengkapan darurat (_Air & makanan_, _Obat-obatan_, _Senter & baterai_, _Dokumen penting_, _Pakaian & selimut_) dan pantau progres kesiapan (`X dari 5 siap`).
   - Lihat bagian **Riwayat info** di bawahnya dan ketuk baris mana pun untuk membuka detail informasinya.
8. **Menu Pengaturan (Ikon Pengaturan di Kanan Atas Dashboard):**
   - Atur **Volume** suara (0–100%).
   - Aktifkan/nonaktifkan jenis bahaya (**Gempa bumi**, **Longsor**, **Gunung api**), **Senyap 22.00–05.00**, **Siaga & Awas tetap bunyi**, serta **Simulasi mode offline** (untuk menguji tampilan data tersimpan tanpa internet).
   - Gunakan 3 pintasan cepat: **Cek notifikasi**, **Keluarga**, dan **Mode mudah** (beralih instan ke tampilan Lansia 60+).
   - Tekan **Uji suara** untuk memeriksa kejernihan suara perangkat.
9. **Menu Widget & Notifikasi (Navigasi Bawah Kanan — _Widget_):**
   - Lihat pratinjau **Widget Layar Utama**, tekan **Pasang widget** untuk menyematkannya ke Home Screen Android (atau tahan layar utama HP Android → _Widget_ → pilih **Siaga Gampong**).
   - Tekan **Kirim contoh** untuk menguji notifikasi layar kunci lengkap dengan atribusi MAGMA, atau ketuk tombol speaker untuk memutar suara notifikasi.

### C. Alur Mode Mudah / Lansia (60 Tahun ke Atas)

1. **Atur Awal Lansia:**
   - Tekan **Cari lokasi saya** (atau pilih kabupaten/kota secara manual).
   - Pilih tombol besar bahasa suara (**Indonesia**, **Aceh**, atau **Gayo**).
   - Tekan tombol kuning **Aktifkan suara**, lalu tombol biru **Selesai**.
2. **Dashboard Lansia:**
   - **Tombol Putih Raksasa (`▶ Dengar`):** Tekan satu kali untuk langsung mendengarkan kondisi kebencanaan daerah saat ini dalam bahasa lokal.
   - **Tombol Merah Raksasa (`Darurat`):** Membuka 3 pilihan penuh — **Saya aman** (hijau, kirim SMS aman ke keluarga), **Tolong saya** (kuning, kirim SMS minta bantuan beserta nama daerah), dan **Telepon 112** (merah).
   - **Tombol Biru Raksasa (`Panduan`):** Menampilkan 2 langkah penyelamatan singkat berukuran sangat besar lengkap dengan tombol **▶ Dengar**.
   - **Tombol `Pengaturan` (Kanan Atas):** Untuk mengubah daerah/bahasa, melihat **Widget & Notifikasi Lansia**, atau beralih kembali ke **Mode Reguler**.

---

## 3. Arsitektur & Pemanfaatan API MAGMA

Sesuai ketentuan teknis dan keamanan kompetisi, seluruh autentikasi dan permintaan ke MAGMA Open API v2 dilakukan **hanya dari sisi server (`backend/`)**. Aplikasi mobile tidak pernah menyimpan `MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, maupun `Bearer Token`.

```text
[MAGMA Open API v2 (vsi.esdm.go.id/data)] ──(polling >= 60 dtk + cache)──┐
                                                                          ▼
[Open-Meteo API (cuaca pelengkap)] ────────────────────────────► [Backend Node.js (Express 5)]
                                                                          │
                   ┌──────────────────────────────────────────────────────┴─────────────────────────┐
                   ▼ (REST JSON tervalidasi Zod)                                                    ▼ (Push saat ada update)
        [Aplikasi Mobile React Native Expo] ◄─────────────────────── [FCM / Modular NotificationProvider]
         ├── Mode Reguler (<60) & Mode Mudah / Lansia (60+)
         ├── Cache Offline (AsyncStorage) + SMS & Titik Kumpul Offline
         ├── Widget Layar Utama Android (react-native-android-widget)
         ├── Peta Wilayah (OpenStreetMap)
         └── Suara Lokal Deterministik (Indonesia / Aceh / Gayo)
```

### Endpoint MAGMA API v2 yang Dimanfaatkan (`backend/src/services/magmaClient.ts`)

- `POST /api/login/stakeholder` — Autentikasi server-side dengan penyimpanan token persisten dan _cooldown_ login >= 65 menit (patuh batas 1 permintaan login/jam).
- `GET /api/public/geohazard/my-location` — Deteksi kabupaten/kota serta poligon Kawasan Rawan Bencana (KRB) gunung api, gerakan tanah, gempa, dan tsunami.
- `GET /api/v2/volcano/list`, `GET /api/v2/volcano/var`, `GET /api/v2/volcano/ven` — Status tingkat aktivitas gunung api resmi (Level I–IV), laporan VAR, kejadian letusan VEN, dan rekomendasi resmi PVMBG.
- `GET /api/v2/ground-movement/filter` & `GET /api/v2/ground-movement/:id` — Tanggapan kejadian gerakan tanah per provinsi dan kabupaten/kota.
- `GET /api/v2/earthquake-tsunami/filter` — Kajian gempa bumi dan potensi tsunami resmi PVMBG.
- `GET /api/v2/area/provinces/:province_id/cities` — Referensi administratif wilayah untuk perluasan ke provinsi lain.

---

## 4. Struktur Repositori

```text
.
├── README.md                    # Dokumentasi utama, tata cara penggunaan, penggunaan AI, & link demo
├── DEPENDENCIES.md              # Daftar komponen perangkat lunak, versi, sumber, dan lisensi
├── SECURITY-SCAN.txt            # Hasil pemindaian kerentanan npm audit (backend & mobile)
├── .env.example                 # Daftar nama variabel lingkungan saja (tanpa nilai asli)
├── backend/                     # Server proxy Node.js + Express 5 + TypeScript
│   ├── .env.example
│   └── src/
│       ├── config/              # env.ts (validasi Zod) & regions.ts (modular Provinsi -> Kab/Kota)
│       ├── services/            # magmaClient, openMeteoClient, cacheStore, regionAggregator, poller, notificationProvider
│       ├── scripts/             # smokeTest.ts
│       ├── app.ts
│       └── server.ts
├── mobile/                      # Aplikasi React Native + Expo + TypeScript
│   ├── .env.example
│   ├── App.tsx                  # Router dual-mode (Reguler & Lansia 60+) dengan animasi MORPH
│   └── src/
│       ├── theme/               # Design tokens (Deep Navy, Electric Cobalt, Ice-Blue, High-Contrast Lansia)
│       ├── data/                # regions.ts, guides.ts, voiceScripts.ts, mockMagmaData.ts
│       ├── services/            # apiClient, storageService, voiceService, notificationService, communicationService, widgetSyncService
│       ├── components/          # GradientSurface, MorphPrimitives, Illustrations, AttributionFooter, RegionMapCard, VoiceTranscriptBanner
│       ├── screens/             # 19 layar lengkap: Welcome, SelectAge, SelectRegion, SelectLanguage, PermissionSetup, Home, Guide, Emergency, FamilyContacts, EmergencyBag, Settings, WidgetHub, Detail, & 5 layar Lansia (60+)
│       └── widget/              # SiagaGampongWidget.tsx & widgetTaskHandler.tsx
├── landing/                     # Landing page distribusi APK (Tailwind CSS CDN + SiagaGampong.apk, deploy Vercel)
└── docs/                        # Arsip catatan audit teknis tambahan
```

---

## 5. Petunjuk Instalasi & Menjalankan Secara Lokal

### Prasyarat

- Node.js >= 20 LTS dan npm
- Expo Go di HP Android (untuk uji cepat) atau Android SDK + JDK 17 (untuk build APK native dengan widget layar utama asli)

### A. Menjalankan Backend (`backend/`)

```bash
cd backend
cp .env.example .env
# Isi MAGMA_APP_ID dan MAGMA_SECRET_KEY dari panitia pada backend/.env
npm install
npm run dev
```

Verifikasi otomatis backend:

```bash
npm run typecheck
npm run build
npm run test:smoke
```

### B. Menjalankan Aplikasi Mobile (`mobile/`)

```bash
cd mobile
cp .env.example .env
# Arahkan EXPO_PUBLIC_API_BASE_URL ke URL backend Anda (mis. http://<IP-LAPTOP>:4000)
npm install
npm start
# Atau pratinjau cepat di browser web:
npm run web
```

### C. Build Native Android (Widget Layar Utama Asli)

```bash
cd mobile
npx expo prebuild --platform android
npx expo run:android
```

---

## 6. Kepatuhan Lisensi & Keamanan

- **Daftar Komponen & Lisensi:** Lihat [DEPENDENCIES.md](DEPENDENCIES.md). Seluruh pustaka dan runtime aplikasi bersifat open source dengan lisensi permisif (`MIT`, `Apache-2.0`, `BSD-2-Clause`, `OFL-1.1`, `ODbL`, `CC BY 4.0`).
- **Pemindaian Kerentanan Dependensi:** Lihat [SECURITY-SCAN.txt](SECURITY-SCAN.txt) (backend: **0 vulnerabilities**; mobile: **0 critical, 0 high**, dengan analisis lengkap temuan moderat transitif).
- **Konfigurasi Aman:** Daftar variabel lingkungan tersedia di [.env.example](.env.example) tanpa nilai rahasia; file `.env` dan penyimpanan token tidak pernah masuk repositori Git.

---

## 7. Penggunaan Asisten Kecerdasan Artifisial

| Asisten AI                  | Kegunaan dalam pengembangan                                                                                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google Gemini (Antigravity) | Perancangan arsitektur backend & mobile, penulisan kerangka kode TypeScript/React Native/Node.js, implementasi ulang UI & animasi MORPH, debugging, verifikasi keamanan dependensi, dan penyusunan dokumentasi teknis. |
| Google Stitch               | Eksplorasi awal referensi tata letak antarmuka pengguna sebelum proses redesain akhir.                                                                                                                                 |

Pernyataan tim:

- Tim bertanggung jawab penuh atas seluruh kode yang diserahkan, termasuk bagian yang dibantu AI (kebenaran, keamanan, kepatuhan lisensi).
- Seluruh anggota tim mampu menjelaskan setiap bagian kode.
- Tidak ada komponen AI proprietary yang menjadi bagian aplikasi saat berjalan: seluruh data kebencanaan diteruskan apa adanya dari API resmi MAGMA Indonesia, PVMBG; panduan kesiapsiagaan bersifat statis berdasarkan rujukan resmi PVMBG/BPBD; dan pengumuman suara Bahasa Indonesia, Bahasa Aceh, serta Bahasa Gayo sepenuhnya menggunakan template deterministik lokal tanpa pemanggilan API AI berbayar maupun AI generatif saat runtime.
