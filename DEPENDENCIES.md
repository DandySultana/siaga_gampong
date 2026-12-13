# Daftar Komponen Perangkat Lunak dan Lisensi

Aturan: setiap komponen yang menjadi bagian aplikasi atau diperlukan untuk menjalankannya (library, framework, SDK, layanan runtime, basis data, dataset, API eksternal) wajib open source dengan lisensi yang jelas. Alat bantu pengembangan (editor, IDE, kompiler, asisten AI, sistem operasi) tidak termasuk.

Seluruh nama, versi, dan lisensi di bawah ini diverifikasi langsung dari `backend/package.json`, `mobile/package.json`, dan metadata paket terpasang (`node_modules/*/package.json`) pada tanggal **13 Desember 2026**.

| Nama | Versi | Sumber | Lisensi | Digunakan untuk |
|---|---|---|---|---|
| Node.js | 24.x (LTS >= 20) | https://github.com/nodejs/node | MIT | Runtime server backend |
| Express | 5.3.0 | https://github.com/expressjs/express | MIT | Server HTTP & REST API backend |
| cors | 2.8.6 | https://github.com/expressjs/cors | MIT | Pengaturan kebijakan CORS backend |
| dotenv | 16.6.1 | https://github.com/motdotla/dotenv | BSD-2-Clause | Pembacaan variabel lingkungan (`.env`) sisi server |
| express-rate-limit | 7.5.1 | https://github.com/express-rate-limit/express-rate-limit | MIT | Pembatasan laju permintaan (*rate limiting*) endpoint API |
| firebase-admin | 14.6.0 | https://github.com/firebase/firebase-admin-node | Apache-2.0 | Pengiriman notifikasi push FCM (dibungkus antarmuka modular `NotificationProvider`) |
| helmet | 8.3.1 | https://github.com/helmetjs/helmet | MIT | Pengamanan HTTP security headers |
| zod | 4.6.7 | https://github.com/colinhacks/zod | MIT | Validasi skema input, parameter API, dan variabel lingkungan |
| React | 19.3.0 | https://github.com/facebook/react | MIT | Pustaka antarmuka deklaratif aplikasi |
| React DOM | 19.3.0 | https://github.com/facebook/react | MIT | Render antarmuka pratinjau web |
| React Native | 0.88.2 | https://github.com/facebook/react-native | MIT | Framework aplikasi mobile Android/iOS lintas platform |
| React Native Web | 0.21.4 | https://github.com/necolas/react-native-web | MIT | Kompatibilitas pratinjau browser web |
| Expo | 58.1.2 | https://github.com/expo/expo | MIT | Runtime & tooling aplikasi React Native |
| expo-font | 58.0.12 | https://github.com/expo/expo/tree/main/packages/expo-font | MIT | Pemuatan font lokal aplikasi |
| expo-location | 58.0.24 | https://github.com/expo/expo/tree/main/packages/expo-location | MIT | Deteksi koordinat GPS pengguna untuk memilih kabupaten/kota |
| expo-notifications | 58.1.11 | https://github.com/expo/expo/tree/main/packages/expo-notifications | MIT | Penanganan izin & notifikasi lokal layar kunci perangkat |
| expo-speech | 58.0.4 | https://github.com/expo/expo/tree/main/packages/expo-speech | MIT | Pembacaan suara lokal deterministik (Indonesia, Aceh, Gayo) |
| expo-status-bar | 58.0.6 | https://github.com/expo/expo/tree/main/packages/expo-status-bar | MIT | Penyesuaian tampilan status bar gelap/terang |
| @expo/vector-icons | 15.1.1 | https://github.com/expo/vector-icons | MIT | Ikon antarmuka MaterialIcons & MaterialCommunityIcons |
| @expo-google-fonts/poppins | 0.4.1 | https://github.com/expo/google-fonts | MIT & OFL-1.1 | Tipografi judul (Poppins) |
| @expo-google-fonts/lato | 0.4.1 | https://github.com/expo/google-fonts | MIT & OFL-1.1 | Tipografi isi teks (Lato) |
| @expo-google-fonts/source-code-pro | 0.4.2 | https://github.com/expo/google-fonts | MIT & OFL-1.1 | Tipografi stempel waktu & koordinat (Source Code Pro) |
| @react-native-async-storage/async-storage | 2.2.0 | https://github.com/react-native-async-storage/async-storage | MIT | Penyimpanan cache offline data MAGMA, kontak keluarga, titik kumpul, dan preferensi |
| @react-native-community/slider | 5.2.1 | https://github.com/callstack/react-native-slider | MIT | Kontrol pengatur volume suara pada halaman Pengaturan |
| react-native-android-widget | 0.26.1 | https://github.com/sAleksovski/react-native-android-widget | MIT | Widget layar utama Android (`SiagaGampongWidget`) |
| react-native-safe-area-context | 5.11.1 | https://github.com/AppAndFlow/react-native-safe-area-context | MIT | Penyesuaian area aman (*safe area*) layar ponsel |
| react-native-svg | 15.16.0 | https://github.com/software-mansion/react-native-svg | MIT | Render gradien antarmuka, emblem kustom, dan ilustrasi kesiapsiagaan |
| Data peta OpenStreetMap | - | https://www.openstreetmap.org | ODbL | Peta dasar lokasi wilayah pada halaman Detail Informasi (wajib atribusi) |

## Komponen platform yang diizinkan
- **Android Platform API** (diwajibkan platform, termasuk intent SMS `sms:`, panggilan darurat `tel:`, AppWidgetProvider, dan Android TextToSpeech Engine).
- **Firebase Cloud Messaging (FCM)** — layanan notifikasi push Android yang secara eksplisit diizinkan panitia. Pada sisi backend, integrasi FCM dibungkus dalam antarmuka modular `NotificationProvider` (`backend/src/services/notificationProvider.ts`) sehingga dapat diganti dengan alternatif open source penuh seperti `ntfy` atau `UnifiedPush` tanpa mengubah logika inti.

## Data dan API eksternal
- **API dan data MAGMA Indonesia, PVMBG** (`https://vsi.esdm.go.id/data`): digunakan khusus selama kompetisi MAGMA API Hackathon 2026 melalui server backend tim dengan autentikasi token persisten dan cache; tidak memberi hak kepemilikan atas data atau sistem MAGMA. Seluruh data diteruskan apa adanya tanpa penafsiran tambahan.
- **Open-Meteo Weather API** (`https://api.open-meteo.com`, dokumentasi: https://open-meteo.com/en/terms): digunakan sebagai data cuaca/hujan pelengkap (lisensi data **CC BY 4.0**), ditampilkan secara terpisah dan berlabel jelas (`Open-Meteo`) sehingga tidak bercampur dengan status resmi MAGMA Indonesia, PVMBG.
- **Data peta OpenStreetMap** (`https://www.openstreetmap.org`): lisensi **ODbL** (Open Database License), digunakan untuk tampilan lokasi wilayah pada halaman Detail Informasi.

## Komponen proprietary
Tidak ada. Seluruh runtime, framework, dan pustaka aplikasi menggunakan lisensi open source yang jelas. Tidak ada API AI berbayar maupun runtime proprietary (seperti n8n atau LLM berbayar) yang digunakan saat aplikasi berjalan.

## Kewajiban atribusi
- **MAGMA Indonesia, PVMBG:** Sumber `"MAGMA Indonesia, PVMBG"`, waktu pembaruan (`WIB`), penanda data tersimpan saat offline, dan keterangan `"Bukan kanal peringatan resmi PVMBG"` ditampilkan secara konsisten di setiap layar informasi, detail bencana, riwayat info, pratinjau & widget layar utama Android, notifikasi, serta skrip suara.
- **Open-Meteo:** Label sumber `"Open-Meteo"` ditampilkan langsung pada bilah cuaca pelengkap sesuai syarat atribusi **CC BY 4.0**.
- **OpenStreetMap:** Atribusi `"© OpenStreetMap contributors (ODbL)"` ditampilkan pada kartu peta di halaman Detail Informasi.
- **Font Google (Poppins, Lato, Source Code Pro):** Menggunakan lisensi **SIL Open Font License 1.1 (OFL-1.1)** dan pustaka wrapper **MIT**.
