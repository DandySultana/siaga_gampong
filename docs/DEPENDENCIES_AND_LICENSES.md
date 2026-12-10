# Daftar Komponen Perangkat Lunak, Dataset, dan Lisensi — Siaga Gampong

Dokumen ini disusun sesuai **Peraturan dan Ketentuan MAGMA API Hackathon 2026 (Bagian 6 angka 5 & Lampiran Bagian 10 angka 7)**. Seluruh komponen runtime berlisensi open source dengan atribusi jelas agar aplikasi dapat dipelihara dan dikembangkan lebih lanjut oleh PVMBG.

---

## 1. Sumber Data & API Eksternal

| Komponen / API | Peran dalam Aplikasi | Sumber | Lisensi / Ketentuan |
| --- | --- | --- | --- |
| **MAGMA Indonesia Open API v2** | Sumber utama data kebencanaan geologi (gunung api, gerakan tanah, gempa bumi, tsunami, geospatial KRB) | https://magma.esdm.go.id / https://vsi.esdm.go.id/data | Hak akses resmi kompetisi PVMBG, Badan Geologi, Kementerian ESDM |
| **Open-Meteo Forecast API** | Data cuaca & curah hujan pelengkap per kabupaten (terpisah dari status resmi MAGMA) | https://open-meteo.com/ | CC-BY 4.0 (API terbuka untuk penggunaan non-komersial/terbuka dengan atribusi) |
| **OpenStreetMap** | Peta wilayah pada halaman Detail Informasi | https://www.openstreetmap.org/ | ODbL 1.0 (Open Database License) |
| **Firebase Cloud Messaging (FCM)** | Layanan push notification Android (diizinkan panitia; diisolasi di balik interface modular `NotificationProvider` agar dapat diganti `ntfy`/`UnifiedPush`) | https://firebase.google.com/docs/cloud-messaging | Diizinkan panitia (SDK server `firebase-admin` berlisensi Apache-2.0) |

---

## 2. Dependensi Backend (`backend/package.json`)

| Nama Paket | Versi Terpasang | Tipe | Lisensi | Sumber |
| --- | --- | --- | --- | --- |
| `cors` | `2.8.6` | dependencies | MIT | https://www.npmjs.com/package/cors |
| `dotenv` | `16.6.1` | dependencies | BSD-2-Clause | https://github.com/motdotla/dotenv |
| `express` | `5.3.0` | dependencies | MIT | https://expressjs.com/ |
| `express-rate-limit` | `7.5.1` | dependencies | MIT | https://github.com/express-rate-limit/express-rate-limit |
| `firebase-admin` | `14.6.0` | dependencies | Apache-2.0 | https://firebase.google.com/ |
| `helmet` | `8.3.1` | dependencies | MIT | https://helmet.js.org/ |
| `zod` | `4.6.7` | dependencies | MIT | https://zod.dev |
| `@types/cors` | `2.8.19` | devDependencies | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/express` | `5.0.6` | devDependencies | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/node` | `22.20.8` | devDependencies | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `tsx` | `4.23.15` | devDependencies | MIT | https://tsx.hirok.io |
| `typescript` | `5.9.3` | devDependencies | Apache-2.0 | https://www.typescriptlang.org/ |

Runtime server: **Node.js** (MIT License — https://nodejs.org/).

---

## 3. Dependensi Aplikasi Mobile (`mobile/package.json`)

| Nama Paket | Versi Terpasang | Tipe | Lisensi | Sumber |
| --- | --- | --- | --- | --- |
| `@expo-google-fonts/lato` | `0.4.1` | dependencies | MIT AND OFL-1.1 | https://github.com/expo/google-fonts |
| `@expo-google-fonts/poppins` | `0.4.1` | dependencies | MIT AND OFL-1.1 | https://github.com/expo/google-fonts |
| `@expo-google-fonts/source-code-pro` | `0.4.2` | dependencies | MIT AND OFL-1.1 | https://github.com/expo/google-fonts |
| `@expo/vector-icons` | `15.1.1` | dependencies | MIT | https://expo.github.io/vector-icons |
| `@react-native-async-storage/async-storage` | `2.2.0` | dependencies | MIT | https://github.com/react-native-async-storage/async-storage |
| `@react-native-community/slider` | `5.2.1` | dependencies | MIT | https://github.com/callstack/react-native-slider |
| `expo` | `58.1.2` | dependencies | MIT | https://github.com/expo/expo |
| `expo-font` | `58.0.12` | dependencies | MIT | https://docs.expo.dev/versions/latest/sdk/font/ |
| `expo-location` | `58.0.24` | dependencies | MIT | https://docs.expo.dev/versions/latest/sdk/location/ |
| `expo-notifications` | `58.1.11` | dependencies | MIT | https://docs.expo.dev/versions/latest/sdk/notifications/ |
| `expo-speech` | `58.0.4` | dependencies | MIT | https://docs.expo.dev/versions/latest/sdk/speech/ |
| `expo-status-bar` | `58.0.6` | dependencies | MIT | https://docs.expo.dev/versions/latest/sdk/status-bar/ |
| `react` | `19.3.0` | dependencies | MIT | https://react.dev/ |
| `react-dom` | `19.3.0` | dependencies | MIT | https://react.dev/ |
| `react-native` | `0.88.2` | dependencies | MIT | https://reactnative.dev/ |
| `react-native-android-widget` | `0.26.1` | dependencies | MIT | https://github.com/sAleksovski/react-native-android-widget |
| `react-native-safe-area-context` | `5.11.1` | dependencies | MIT | https://github.com/AppAndFlow/react-native-safe-area-context |
| `react-native-svg` | `15.16.0` | dependencies | MIT | https://github.com/software-mansion/react-native-svg |
| `react-native-web` | `0.21.4` | dependencies | MIT | https://github.com/necolas/react-native-web |
| `@types/react` | `19.3.3` | devDependencies | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `typescript` | `6.0.3` | devDependencies | Apache-2.0 | https://www.typescriptlang.org/ |

Komponen platform yang diizinkan (Lampiran Bagian 10 angka 4): **Android Platform SDK / AppWidget API** & **Android TextToSpeech API**.
