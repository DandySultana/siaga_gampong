# Laporan Keamanan & Pemindaian Kerentanan Dependensi — Siaga Gampong

Dokumen ini melampirkan hasil pemeriksaan keamanan aplikasi dan hasil `npm audit` sesuai **Ketentuan Teknis dan Keamanan MAGMA API Hackathon 2026 (Lampiran Bagian 7)**.

---

## 1. Checklist Kepatuhan Keamanan Aplikasi

| Persyaratan (Lampiran Bagian 2, 3, 7, 8) | Status | Implementasi |
| --- | --- | --- |
| Tidak ada `Secret Key`, token, atau kredensial di kode sumber / git history | Terpenuhi | Seluruh kredensial hanya dibaca dari environment variable (`backend/src/config/env.ts`); `.env` & `data/token-state.json` masuk `.gitignore`; `.env.example` tersedia di `backend/` dan `mobile/`. |
| Akses & login MAGMA API hanya dari sisi server (`backend`) | Terpenuhi | `mobile/` hanya memanggil REST API backend (`EXPO_PUBLIC_API_BASE_URL`), tidak pernah menyimpan `MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, maupun Bearer Token. |
| Batas login 1x/jam & reuse token | Terpenuhi | `magmaClient.ts` menyimpan token & timestamp percobaan login ke disk sebelum request dikirim (cooldown ≥ 65 menit), membersihkan token persisten pada HTTP `401`, dan menghormati header `Retry-After` pada HTTP `429`. |
| Caching wajib & polling ≥ 3 detik | Terpenuhi | `cacheStore.ts` menyimpan cache TTL persisten (default 600 detik), dan `env.ts` memaksakan batas bawah interval polling ≥ 60 detik (default 300 detik). |
| Validasi seluruh masukan pengguna | Terpenuhi | Semua parameter query, path, dan body divalidasi ketat dengan skema `zod` di `backend/src/app.ts` (termasuk batas koordinat Indonesia `lat: -11.5..6.5`, `lng: 94.5..141.5`). |
| Tidak ada fungsi upload berkas / administrasi tanpa autentikasi | Terpenuhi | Aplikasi tidak menyediakan endpoint upload berkas. Endpoint uji notifikasi `/api/admin/test-notification` dinonaktifkan secara default (`403`) kecuali `ADMIN_API_KEY` dikonfigurasi dan cocok via `crypto.timingSafeEqual`. |
| Perlindungan header HTTP & rate limit backend | Terpenuhi | Menggunakan `helmet`, `app.set('trust proxy', 1)` untuk reverse proxy HTTPS, pembatasan CORS origin, batas payload JSON `16kb`, serta `express-rate-limit` (120 req/menit). |
| HTTPS untuk aplikasi demonstrasi daring | Siap | Panduan deploy HTTPS disertakan di `README.md`. |
| Akurasi, atribusi, & penanda cache offline | Terpenuhi | Setiap tampilan (Beranda, Detail, Notifikasi, Widget) menyertakan `"MAGMA Indonesia, PVMBG"`, waktu update, disclaimer `"Aplikasi ini bukan kanal peringatan resmi PVMBG."`, serta flag `isStaleCache` / `"Bukan data terkini"` saat menampilkan cache/offline; cabang `else` live MAGMA mencegah data placeholder tampil sebagai data live. |

---

## 2. Hasil Pemindaian Kerentanan Dependensi (`npm audit`)

Tanggal pemindaian terakhir: **12 Desember 2026**

### A. Backend (`backend/`)
Perintah:
```powershell
cd backend
npm audit --omit=dev
npm audit
```
Hasil:
```text
found 0 vulnerabilities
```
**Ringkasan Backend:** `0 Critical`, `0 High`, `0 Moderate`, `0 Low`.

### B. Aplikasi Mobile (`mobile/`)
Perintah:
```powershell
cd mobile
npm audit --omit=dev
```
Hasil:
```text
7 moderate severity vulnerabilities (0 critical, 0 high)
- minimatch (moderate) — dependensi transitif build-time milik @expo/fingerprint -> expo@58.1.2 (tidak dieksekusi saat runtime pada aplikasi Android).
- css-what / css-select (moderate) — dependensi transitif milik react-native-svg@15.16.0 (aplikasi hanya merender SVG statis internal, tidak pernah mem-parsing input CSS/SVG dari pengguna).
```
**Ringkasan Mobile:** `0 Critical`, `0 High`, `7 Moderate` (seluruhnya dependensi transitif internal Expo SDK 58 / `react-native-svg` yang tidak menerima input eksternal dari pengguna).
