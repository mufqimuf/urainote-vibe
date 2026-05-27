# 📖 Panduan Lengkap Setup UraiNote

Aplikasi UraiNote dirancang agar dapat di-deploy secara mudah di PC sendiri (*localhost*) maupun di platform cloud. Dokumen ini memandu Anda melakukan instalan kunci API (*API Keys*) serta sinkronisasi database dari nol.

---

## 📌 Prasyarat Sistem
Sebelum memulai, pastikan perangkat Anda telah terinstal:
- **Node.js** v18 atau v20 ke atas
- **NPM** atau alat pengelola paket sejenis

---

## ⚡ Langkah 1: Mendapatkan Kunci API Google Gemini (Gratis)
UraiNote memanfaatkan kecerdasan buatan **Gemini 3.5-Flash** untuk menguraikan tulisan Anda. Anda bisa memfungsikannya secara gratis:

1. Buka halaman peramban baru dan meluncur ke [Google AI Studio](https://aistudio.google.com).
2. Masuk menggunakan akun Google Anda.
3. Klik tombol **"Get API Key"** yang berada di panel menu kiri samping.
4. Pilih pilihan **"Create API Key"** &rarr; Anda bisa memilih integrasi proyek Google Cloud yang sudah ada atau membuat kunci baru secara instan.
5. Salin string kunci privat yang diawali dengan format `AIzaSy...`.
6. Simpan kunci tersebut ke kolom input **Setup Wizard** pada halaman awal aplikasi atau simpan di lingkungan konfigurasi `.env`.

> ⚠️ **Catatan Limitasi:** Akses Gemini gratis menyediakan batas hingga 15 permintaan per menit serta 1.500 permintaan setiap kalinya. Ini sangat berlimpah dan lebih dari cukup untuk penggunaan harian pribadi.

---

## 💾 Langkah 2: Setup Database Supabase & Migrasi SQL (Opsional)
Jika Anda ingin menyelaraskan data agar disimpan ke dalam database terstruktur di cloud, gunakan platform gratis Supabase:

1. Meluncur ke [Supabase Dashboard](https://supabase.com) dan buat akun baru.
2. Buat proyek baru dengan menekan tombol **"New Project"**, pilih server region terdekat, lalu berikan kata sandi basis data Anda.
3. Tunggu proses provisi infrastruktur selesai (~2 menit).
4. Navigasikan ke **Project Settings &rarr; API** untuk mengambil **Project URL** serta **Anon Public API Key**.
5. Salin dan tempel kedua nilai di atas ke form konfigurasi aplikasi.
6. Untuk mengatur tabel, klik menu **SQL Editor &rarr; New Query**, buka berkas SQL di direktori `/supabase/migrations/001_initial_schema.sql`, salin seluruh kodenya, tempel di editor Supabase, lalu jalankan tombol **Run**.

---

## 🔐 Langkah 3: Mengaktifkan Google OAuth Login (Opsional)
Untuk dapat melakukan sistem login Google yang aman:

1. Di Dasbor Supabase Anda, masuk ke **Authentication &rarr; Providers**, klik bagian **Google** dan ubah toggle menjad **Enable (ON)**.
2. Anda akan melihat kolom **Authorized Redirect URI**, salin pengenal URL ini.
3. Buka halaman konsol [Google Cloud Console Credentials](https://console.cloud.google.com).
4. Buat proyek baru, klik **Create Credentials &rarr; OAuth Client ID**.
5. Pilih tipe **Web Application**, lalu tempel pengenal URL Supabase tadi ke bagian **Authorized Redirect URIs**.
6. Klik sesudah itu tombol **Create** untuk menghasilkan *Client ID* dan *Client Secret*.
7. Masukkan kedua nilai kredensial Google tersebut ke setelan provider Google di Supabase Anda, lalu klik **Save**.

---

## 🛠️ Langkah 4: Menjalankan Aplikasi di Localhost

1. Pastikan Anda telah menginstal seluruh pustaka dependensi:
   ```bash
   npm install
   ```
2. Jalankan aplikasi dengan mode pengembangan:
   ```bash
   npm run dev
   ```
3. Buka alamat `http://localhost:3000` di peramban Anda. Aplikasi akan langsung mengarahkan Anda ke dasbor Setup Wizard jika konfigurasi draf Anda belum selesai. Selesaikan langkahnya, dan draf agenda harian Anda langsung siap diurai!

---

## ❓ FAQ / Troubleshooting Pertanyaan Umum

#### 1. Kenapa muncul pesan error "GEMINI_API_KEY is not configured"?
**Solusi:** Kunci API Gemini Anda belum di-input dengan benar di Setup Wizard atau draf server. Buka tab **Pengaturan**, verifikasi kunci Anda, lalu klik "Test Koneksi".

#### 2. Kapan draf jadwal saya di-autosave?
**Solusi:** Area textarea pada menu Brain Dump secara otomatis menyimpan draf ketikan Anda ke penyimpanan memori lokal (*localStorage*) setiap 2 detik sekali ketika Anda berhenti mengetik. Anda tidak akan kehilangan draf meskipun peramban ditutup secara tidak sengaja.

#### 3. Apakah saya bisa mengoperasikan aplikasi ini secara offline penuh?
**Solusi:** Benar! Anda bisa menggunakan penyimpanan lokal dan mematikan data cloud. Kunci API Gemini tetap memerlukan koneksi internet aktif karena harus memproses teks ke API server cloud Google, namun semua sisa database dapat disimpan lokal di penyimpanan internal Anda.

#### 4. Bagaimana cara mengatur ulang (*reset*) seluruh data?
**Solusi:** Masuk ke tab **Pengaturan**, lalu tekan tombol **Bersihkan Semua Riwayat**. Seluruh sesi histori dan draf tugas akan segera dibersihkan dari penyimpanan peramban.

#### 5. Kenapa durasi tugas saya tidak tertib di jamnya?
**Solusi:** Pastikan Anda mengisi waktu mulai yang sesuai di kolom panel ketik (misal: `08:00`). Ketika Anda mengedit durasi tugas di baris tabel, seluruh baris di bawahnya akan bergeser secara rapi sesuai cascade kalkulator.
